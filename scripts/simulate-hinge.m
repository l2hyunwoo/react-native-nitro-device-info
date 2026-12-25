// Opens and closes a simulated iPhone Duo. scripts/listeners-e2e.mjs builds this file and runs it
// inside the simulator, because simctl and devicectl have no command for the hinge.
//
// It adds a virtual hinge sensor. Each line on stdin is the next angle in degrees, from 0 (closed)
// to 180 (open). The hinge moves there in about half a second, and then the angle is printed.
//
// The sensor uses private API, so an Xcode update can break it. The event has the same layout as
// the one from the simulator's own sensor, "CoreMotion_DeviceStateRelay".
#import <Foundation/Foundation.h>
#import <dlfcn.h>
#import <mach/mach_time.h>

enum { kUsagePage = 0xFF0C, kUsage = 0x21, kStateUsage = 0x80, kPhaseChanged = 2, kPhaseEnded = 4, kSteps = 40 };

@interface HIDVirtualEventService : NSObject
- (void)setDelegate:(id)delegate;
- (void)setDispatchQueue:(dispatch_queue_t)queue;
- (void)activate;
- (BOOL)dispatchEvent:(id)event;
@end

@interface NSObject (HingeEvent)
- (void)setHingeAngleState:(unsigned char)state;
@end

static double currentAngle = 0;

static id HingeEvent(double angle, double velocity, uint16_t phase) {
  CFTypeRef (*createHinge)(CFAllocatorRef, uint64_t, double, double, double, uint32_t) =
      dlsym(RTLD_DEFAULT, "IOHIDEventCreateHingeAngleEvent");
  CFTypeRef (*createVendor)(CFAllocatorRef, uint64_t, uint32_t, uint32_t, uint32_t, const void *, CFIndex, uint32_t) =
      dlsym(RTLD_DEFAULT, "IOHIDEventCreateVendorDefinedEvent");
  void (*append)(CFTypeRef, CFTypeRef, uint32_t) = dlsym(RTLD_DEFAULT, "IOHIDEventAppendEvent");
  void (*setPhase)(CFTypeRef, uint16_t) = dlsym(RTLD_DEFAULT, "IOHIDEventSetPhase");

  uint64_t now = mach_continuous_time();
  uint8_t state = angle <= 1 ? 0 : angle < 179 ? 1 : 2;
  struct __attribute__((packed)) {
    float angle, mechanicalAngle;
    uint64_t timestamp;
    float progress;
    uint8_t state;
  } data = {(float)angle, (float)angle, now, (float)(angle / 180), state};

  CFTypeRef event = createHinge(NULL, now, angle, angle, velocity, 0);
  [(__bridge id)event setHingeAngleState:state];
  CFTypeRef child = createVendor(NULL, now, kUsagePage, kStateUsage, 0, &data, sizeof(data), 0);
  append(event, child, 0);
  CFRelease(child);
  setPhase(event, phase);
  return CFBridgingRelease(event);
}

@interface HingeDelegate : NSObject
@end

@implementation HingeDelegate
- (BOOL)setProperty:(id)value forKey:(NSString *)key forService:(id)service {
  return YES;
}
- (id)propertyForKey:(NSString *)key forService:(id)service {
  return @{
    @"PrimaryUsagePage" : @(kUsagePage),
    @"PrimaryUsage" : @(kUsage),
    @"DeviceUsagePairs" : @[ @{@"DeviceUsagePage" : @(kUsagePage), @"DeviceUsage" : @(kUsage)} ],
    @"Product" : @"simulate-hinge",
    @"ReportInterval" : @10000,
  }[key];
}
- (id)copyEventMatching:(NSDictionary *)matching forService:(id)service {
  return HingeEvent(currentAngle, 0, kPhaseEnded);
}
- (void)notification:(NSInteger)type withProperty:(NSDictionary *)property forService:(id)service {
}
@end

int main(void) {
  @autoreleasepool {
    dlopen("/System/Library/PrivateFrameworks/HID.framework/HID", RTLD_NOW);
    HIDVirtualEventService *service = [NSClassFromString(@"HIDVirtualEventService") new];
    HingeDelegate *delegate = [HingeDelegate new];
    [service setDelegate:delegate];
    [service setDispatchQueue:dispatch_queue_create("simulate-hinge", DISPATCH_QUEUE_SERIAL)];
    [service activate];
    usleep(700 * 1000);

    char line[32];
    while (fgets(line, sizeof(line), stdin)) {
      double from = currentAngle, to = atof(line);
      for (int step = 1; step <= kSteps; step++) {
        BOOL last = step == kSteps;
        currentAngle = from + (to - from) * step / kSteps;
        [service dispatchEvent:HingeEvent(currentAngle, last ? 0 : (to - from) * 2, last ? kPhaseEnded : kPhaseChanged)];
        usleep(12 * 1000);
      }
      printf("%g\n", to);
      fflush(stdout);
    }
    _exit(0);
  }
}

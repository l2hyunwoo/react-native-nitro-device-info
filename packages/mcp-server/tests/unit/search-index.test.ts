import { parseDeviceInfoContent } from '../../src/indexer/api-parser';
import { buildSearchIndex, search } from '../../src/indexer/search';
import type { DocumentationChunk } from '../../src/types/index';
import { SAMPLE_DEVICE_INFO_CONTENT } from '../fixtures/sample-device-info';

const chunk = (id: string, title: string, content: string): DocumentationChunk => ({
  id,
  source: `${id}.md`,
  title,
  content,
  type: 'guide',
  headingLevel: 1,
  mentionedApis: [],
  platforms: [],
});

describe('buildSearchIndex', () => {
  const apis = parseDeviceInfoContent(SAMPLE_DEVICE_INFO_CONTENT);
  const chunks = [
    chunk('battery', 'Battery guide', 'Read the battery level, then the battery state.'),
    chunk('setup', 'Setup', 'Install the package.'),
  ];
  const index = buildSearchIndex(apis, chunks);

  it('counts APIs and chunks as documents', () => {
    expect([...index.apis.keys()]).toEqual(apis.map(({ name }) => name));
    expect(index.chunks).toEqual(chunks);
    expect(index.documentCount).toBe(apis.length + 2);
    expect([...index.documentLengths.keys()]).toEqual([
      ...apis.map(({ name }) => `api:${name}`),
      'doc:battery',
      'doc:setup',
    ]);
    const total = [...index.documentLengths.values()].reduce((sum, n) => sum + n, 0);
    expect(index.averageDocumentLength).toBe(total / index.documentCount);
  });

  it('counts a repeated term once per document', () => {
    expect(index.documentLengths.get('doc:battery')).toBe(7);
    const documents = index.invertedIndex.get('battery')!;
    expect(documents.has('doc:battery')).toBe(true);
    expect(documents.has('doc:setup')).toBe(false);
    for (const [term, ids] of index.invertedIndex) {
      expect(index.termDocumentFrequencies.get(term)).toBe(ids.size);
    }
  });

  it('keeps the order and the scores of results', () => {
    const ranked = (query: string) =>
      search(index, query, 5).map(({ item, score }) => [
        'title' in item ? item.title : item.name,
        score,
      ]);
    expect(ranked('battery level')).toEqual([
      ['Battery guide', 100],
      ['getBatteryLevel', 97],
      ['isLowBatteryLevel', 96],
      ['getPowerState', 64],
      ['getIsBatteryCharging', 42],
    ]);
    expect(ranked('memory')).toEqual([
      ['getUsedMemory', 100],
      ['totalMemory', 72],
    ]);
    expect(ranked('install package')).toEqual([['Setup', 100]]);
  });
});

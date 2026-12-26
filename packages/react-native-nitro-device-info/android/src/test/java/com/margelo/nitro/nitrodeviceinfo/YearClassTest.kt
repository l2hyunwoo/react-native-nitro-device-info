package com.margelo.nitro.nitrodeviceinfo

import org.junit.Assert.assertEquals
import org.junit.Test

class YearClassTest {
    private fun assertYear(
        expected: Int,
        ram: Long,
        cores: Int = 8,
        maxFreqMHz: Int? = null,
    ) {
        val label = "ram=$ram cores=$cores maxFreqMHz=$maxFreqMHz"
        assertEquals(label, expected, yearClass(ram, cores) { maxFreqMHz?.times(1000) ?: -1 })
    }

    @Test
    fun `RAM decides the year at each limit`() {
        val limits =
            listOf(
                1536 * MB to 2013,
                2 * GB to 2013,
                3 * GB to 2014,
                4 * GB to 2015,
                6 * GB to 2017,
                8 * GB to 2019,
                12 * GB to 2021,
                16 * GB to 2023,
            )
        limits.zipWithNext().forEach { (lower, upper) ->
            assertYear(upper.second, lower.first + 1)
            assertYear(upper.second, upper.first)
        }
        assertYear(2025, 16 * GB + 1)
        assertYear(2025, Long.MAX_VALUE)
    }

    @Test
    fun `up to 768 MB depends on the core count`() {
        for (ram in listOf(1L, 768 * MB)) {
            assertYear(2009, ram, cores = 1)
            assertYear(2010, ram, cores = 2)
        }
    }

    @Test
    fun `up to 1 GB depends on the frequency`() {
        for (ram in listOf(768 * MB + 1, 1 * GB)) {
            assertYear(2011, ram, maxFreqMHz = null)
            assertYear(2011, ram, maxFreqMHz = 1299)
            assertYear(2012, ram, maxFreqMHz = 1300)
        }
    }

    @Test
    fun `up to 1536 MB depends on the frequency`() {
        for (ram in listOf(1 * GB + 1, 1536 * MB)) {
            assertYear(2012, ram, maxFreqMHz = null)
            assertYear(2012, ram, maxFreqMHz = 1799)
            assertYear(2013, ram, maxFreqMHz = 1800)
        }
    }

    @Test
    fun `unknown RAM and frequency use the core count`() {
        val years = mapOf(1 to 2008, 2 to 2011, 3 to 2011, 4 to 2012, 5 to 2012, 6 to 2015, 7 to 2015, 8 to 2018, 64 to 2018)
        for (ram in listOf(-1L, 0L)) {
            years.forEach { (cores, year) -> assertYear(year, ram, cores) }
        }
        assertEquals(2018, yearClass(-1, 8) { 0 })
    }

    @Test
    fun `unknown RAM uses the middle of the core year and the frequency year`() {
        // One core is 2008, so the expected value is halfway between 2008 and the frequency year, rounded down.
        val frequencyYears =
            listOf(528 to 2008, 620 to 2009, 1020 to 2010, 1220 to 2011, 1520 to 2012, 2020 to 2013, 2500 to 2015, 3000 to 2018)
        frequencyYears.forEach { (mhz, year) -> assertYear((2008 + year) / 2, -1, cores = 1, maxFreqMHz = mhz) }
        frequencyYears.zipWithNext().forEach { (lower, upper) ->
            assertYear((2008 + upper.second) / 2, -1, cores = 1, maxFreqMHz = lower.first + 1)
        }
        assertYear(2014, -1, cores = 1, maxFreqMHz = 3001)

        // The frequency year can also be the lower one.
        assertYear(2013, -1, cores = 8, maxFreqMHz = 500)
        assertYear(2019, -1, cores = 8, maxFreqMHz = 3200)
    }

    @Test
    fun `the frequency is read only when it is needed`() {
        var reads = 0
        val read = { reads++ }
        yearClass(768 * MB, 1, read)
        yearClass(1536 * MB + 1, 8, read)
        assertEquals(0, reads)
        yearClass(1 * GB, 8, read)
        assertEquals(1, reads)
    }

    private companion object {
        const val MB = 1024L * 1024L
        const val GB = 1024L * MB
    }
}

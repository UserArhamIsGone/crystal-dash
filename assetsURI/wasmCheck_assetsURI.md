

<table>
    <tr>
        <th>Gradle Root Project</th>
        <th>Requested Tasks</th>
        <th>Gradle Version</th>
        <th>Build Outcome</th>
        <th>Build&nbsp;Scan®</th>
    </tr>
    <tr>
        <td>crystal-dash-teavm</td>
        <td>clean check</td>
        <td align='center'>9.9.4</td>
        <td align='center'>:white_check_mark:</td>
        <td><a href="https://scans.gradle.com" rel="nofollow" target="_blank"><img src="https://img.shields.io/badge/Not%20published-lightgrey" alt="Build Scan not published" /></a></td>
    </tr>
    <tr>
        <td>crystal-dash-teavm</td>
        <td>packageClassesWasm</td>
        <td align='center'>9.9.4</td>
        <td align='center'>:white_check_mark:</td>
        <td><a href="https://scans.gradle.com" rel="nofollow" target="_blank"><img src="https://img.shields.io/badge/Not%20published-lightgrey" alt="Build Scan not published" /></a></td>
    </tr>
</table>
    
<details>
<summary><h4>Caching for Gradle actions was enabled - expand for details</h4></summary>

- [Cache was enabled](https://github.com/gradle/actions/blob/main/docs/setup-gradle.md#caching-build-state-between-jobs). Action attempted to both restore and save the Gradle User Home.
- [Cache cleanup](https://github.com/gradle/actions/blob/main/docs/setup-gradle.md#configuring-cache-cleanup) was enabled. Stale files in Gradle User Home were purged before saving to the cache.


<table>
    <tr><td></td><th>Count</th><th>Total Size (Mb)</th><th>Total Time (ms)</tr>
    <tr><td>Entries Restored</td>
        <td>8</td>
        <td>229</td>
        <td>13560</td>
    </tr>
    <tr><td>Entries Saved</td>
        <td>3</td>
        <td>8</td>
        <td>3169</td>
    </tr>
</table>
    

<h5>Cache Entry Details</h5>
<pre>
    Entry: Gradle User Home
    Requested Key : gradle-home-v1|Linux-X64|compile[55af3f870b6f25e5890bb19726e7c007]-be81645ec4a688fee9c6d1334e5cfa7b3d85180d
    Restored  Key : gradle-home-v1|Linux-X64|compile[55af3f870b6f25e5890bb19726e7c007]-a719ebea357e83bc5125542229c23c37a273caad
              Size: 8 MB (7932161 B)
              Time: 1620 ms
              (Entry restored: partial match found)
    Saved     Key : gradle-home-v1|Linux-X64|compile[55af3f870b6f25e5890bb19726e7c007]-be81645ec4a688fee9c6d1334e5cfa7b3d85180d
              Size: 8 MB (7936996 B)
              Time: 1243 ms
              (Entry saved)
---
Entry: /home/runner/.gradle/caches/9.9.4/generated-gradle-jars/gradle-api-9.9.4.jar
    Requested Key : gradle-generated-gradle-jars-v1-f547049b2798ad156f18ccbd19ad185e
    Restored  Key : gradle-generated-gradle-jars-v1-f547049b2798ad156f18ccbd19ad185e
              Size: 38 MB (39924688 B)
              Time: 2267 ms
              (Entry restored: exact match found)
    Saved     Key : 
              Size: 
              Time: 
              (Entry not saved: contents unchanged)
---
Entry: /home/runner/.gradle/wrapper/dists/gradle-9.9.4-bin/cz5288b31tb0e8cpplasp7z5l
    Requested Key : gradle-wrapper-zips-v1-cbcdfd1eb8c2552846a6a45dae852ea3
    Restored  Key : gradle-wrapper-zips-v1-cbcdfd1eb8c2552846a6a45dae852ea3
              Size: 128 MB (134359367 B)
              Time: 2933 ms
              (Entry restored: exact match found)
    Saved     Key : 
              Size: 
              Time: 
              (Entry not saved: contents unchanged)
---
Entry: /home/runner/.gradle/caches/modules-*/files-*/*/*/*/*
    Requested Key : gradle-dependencies-v1-4d20f96e13240bac1af14269d0e67d1f
    Restored  Key : gradle-dependencies-v1-4d20f96e13240bac1af14269d0e67d1f
              Size: 51 MB (53489721 B)
              Time: 2205 ms
              (Entry restored: exact match found)
    Saved     Key : 
              Size: 
              Time: 
              (Entry not saved: contents unchanged)
---
Entry: /home/runner/.gradle/caches/jars-*/*/
    Requested Key : gradle-instrumented-jars-v1-1db903c1078308b0bacfd8087824030f
    Restored  Key : gradle-instrumented-jars-v1-1db903c1078308b0bacfd8087824030f
              Size: 0 MB (64516 B)
              Time: 910 ms
              (Entry restored: exact match found)
    Saved     Key : gradle-instrumented-jars-v1-2ecdeb2c4bc7100ccc1a0c7a6a532df1
              Size: 0 MB (64648 B)
              Time: 954 ms
              (Entry saved)
---
Entry: /home/runner/.gradle/caches/*/kotlin-dsl/accessors/*/
/home/runner/.gradle/caches/*/kotlin-dsl/scripts/*/
    Requested Key : gradle-kotlin-dsl-v1-1a7010bac45956e2d293802aefbea5e5
    Restored  Key : gradle-kotlin-dsl-v1-1a7010bac45956e2d293802aefbea5e5
              Size: 0 MB (117731 B)
              Time: 1007 ms
              (Entry restored: exact match found)
    Saved     Key : 
              Size: 
              Time: 
              (Entry not saved: contents unchanged)
---
Entry: /home/runner/.gradle/caches/*/groovy-dsl/*/
    Requested Key : gradle-groovy-dsl-v1-e3883832ed372bb2170b6d17db7843d1
    Restored  Key : gradle-groovy-dsl-v1-e3883832ed372bb2170b6d17db7843d1
              Size: 0 MB (100881 B)
              Time: 1028 ms
              (Entry restored: exact match found)
    Saved     Key : gradle-groovy-dsl-v1-6237ab99dab3035c2b86918d2dfca906
              Size: 0 MB (102254 B)
              Time: 972 ms
              (Entry saved)
---
Entry: /home/runner/.gradle/caches/transforms-4/*/
/home/runner/.gradle/caches/*/transforms/*/
    Requested Key : gradle-transforms-v1-1ce0def25c781f5289a1061b897044ea
    Restored  Key : gradle-transforms-v1-1ce0def25c781f5289a1061b897044ea
              Size: 4 MB (4174919 B)
              Time: 1590 ms
              (Entry restored: exact match found)
    Saved     Key : 
              Size: 
              Time: 
              (Entry not saved: contents unchanged)
---
Entry: /home/runner/work/crystal-dash/crystal-dash/.gradle/configuration-cache
    Requested Key : 
    Restored  Key : 
              Size: 
              Time: 
              (Entry not restored: not requested)
    Saved     Key : 
              Size: 
              Time: 
              (Entry not saved: No encryption key provided)

</pre>
</details>
    

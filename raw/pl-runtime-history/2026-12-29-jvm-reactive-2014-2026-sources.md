# JVM Reactive Stack (2014-2026): Reactive Manifesto, Reactive Streams, Akka BSL 1.1 & Virtual Threads Sources

> Source: https://adtmag.com/articles/2014/04/22/akka-reactive-streams-spec.aspx ; https://www.reactivemanifesto.org/ ; https://engineering.linecorp.com/en/blog/reactive-streams-armeria-1 ; https://akka.io/blog/lightbend-changes-its-software-licensing-model-for-akka-technology ; https://www.playframework.com/documentation/3.0.x/General ; https://softwaremill.com/what-to-do-with-your-end-of-life-akka/ ; https://blog.lunatech.com/posts/2023-10-27-akka-licence-change-one-year-later/ ; https://javapro.io/2026/11/17/api-modernization-for-2026-async-reactive-virtual-threads-or-event-driven/ ; https://itsmegayan.medium.com/java-21-virtual-threads-vs-reactive-streams-a684ac210704 ; https://stackoverflow.com/questions/78318131/do-java-21-virtual-threads-address-the-main-reason-to-switch-to-reactive-single
> Collected: 2026-12-29
> Published: 2014-04-22 to 2026-11-17

## 2014-2017: Formation and Standardization

- `2014-04-16` / `2014-04-17` (corrected from `2014-04-22` press coverage date; see `2026-12-29-2014-audit-supplement-and-candidate-backlog-sources.md` for Maven Central `0.2` timestamp `2014-04-16 17:17` and Norman Maurer `2014-04-17` announcement): Typesafe published Akka Streams `0.2` and Reactive Streams left stealth mode; ADTmag covered the release on `2014-04-22` (`https://adtmag.com/articles/2014/04/22/akka-reactive-streams-spec.aspx`).
- `2014-09-16` (primary source: `https://www.reactivemanifesto.org/`): The Reactive Manifesto (`2.0`) was published, defining reactive systems around four traits: Responsive, Resilient, Elastic, and Message-Driven.
- `2015-04` and `2017-09` (secondary engineering blog: `https://engineering.linecorp.com/en/blog/reactive-streams-armeria-1`): The Reactive Streams `1.0.0` specification for the JVM was released in April 2015 (`2015-04`), and was adopted into the Java `9` `Flow` API in September 2017 (`2017-09`).

## 2022-2023: Lightbend Akka License Change and Ecosystem Fragmentation

- `2022-09-07` (primary announcement: `https://akka.io/blog/lightbend-changes-its-software-licensing-model-for-akka-technology`): Lightbend switched Akka from Apache `2.0` to Business Source License (`BSL`) `v1.1` starting with Akka `2.7` and Akka HTTP `10.4`.
- License terms and EOL dates (primary & secondary analyses: `https://softwaremill.com/what-to-do-with-your-end-of-life-akka/`, `https://blog.lunatech.com/posts/2023-10-27-akka-licence-change-one-year-later/`):
  - `BSL v1.1` is source-available; a paid commercial production license is required for companies above a `$25M` revenue threshold, and code reverts to Apache `2.0` after `3` years.
  - The final Apache `2.0` branch was Akka `2.6.x`, which reached EOL on `2023-10-19` (October 19, 2023).
- Ecosystem consequences (primary docs & secondary analyses: `https://www.playframework.com/documentation/3.0.x/General`, `https://softwaremill.com/what-to-do-with-your-end-of-life-akka/`, `https://blog.lunatech.com/posts/2023-10-27-akka-licence-change-one-year-later/`):
  - Triggered the community fork Apache Pekko.
  - Play `3.0` migrated away from Akka and Akka HTTP to Apache Pekko and Pekko HTTP.
  - Pushed Scala teams further toward pure-functional effect runtimes such as Cats Effect and ZIO.

## 2023-2026: Java 21 Virtual Threads vs. Reactive Streams Scope Re-Calibration

- Secondary engineering evaluations (`https://javapro.io/2026/11/17/api-modernization-for-2026-async-reactive-virtual-threads-or-event-driven/`, `https://itsmegayan.medium.com/java-21-virtual-threads-vs-reactive-streams-a684ac210704`, `https://stackoverflow.com/questions/78318131/do-java-21-virtual-threads-address-the-main-reason-to-switch-to-reactive-single`):
  - Java `21` Virtual Threads handle high-concurrency blocking I/O (REST, gRPC, JDBC) using imperative code style and readable stack traces (with `spring.threads.virtual.enabled=true` in Spring Boot `3.2+`), removing the primary OS-thread bottleneck that drove general-purpose reactive adoption for standard request-response services.
  - Reactive Streams, Project Reactor, and Spring WebFlux retain clear domain relevance specifically for continuous streaming data, SSE/WebSocket push, Kafka pipelines, and explicit end-to-end backpressure propagation, and are increasingly combined with virtual threads rather than used as a blanket replacement for blocking I/O.

# 第 8 章　定制 new 和 delete

Customizing new and delete

当计算环境（例如 Java 和.NET）夸耀自己内置“垃圾回收能力”的当今，C++ 对内存管理的纯手工法也许看起来有点老气。但是许多苛刻的系统程序开发人员之所以选择 C++，就是因为它允许他们手工管理内存。这样的开发人员研究并学习他们的软件使用内存的行为特征，然后修改分配和归还工作，以求获得其所建置的系统的最佳效率（包括时间和空间）。

这样做的前提是，了解 C++ 内存管理例程的行为。这正是本章焦点。这场游戏的两个主角是分配例程和归还例程（allocation and deallocation routines，也就是 `operator` `new` 和 `operator` `delete`），配角是 `new`-handler，这是当 `operator` `new` 无法满足客户的内存需求时所调用的函数。

多线程环境下的内存管理，遭受单线程系统不曾有过的挑战。由于 heap 是一个可被改动的全局性资源，因此多线程系统充斥着发狂访问这一类资源的 race conditions（竞速状态）出现机会。本章多个条款提及使用可改动之 `static` 数据，这总是会令线程感知（thread-aware）程序员高度警戒如坐针毡。如果没有适当的同步控制（synchronization），一旦使用无锁（`lock`-free）算法或精心防止并发访问（concurrent access）时，调用内存例程可能很容易导致管理 heap 的数据结构内容败坏。我不想一再提醒你这些危险，我只打算在这里提一下，然后假设你会牢记在心。

另外要记住的是，`operator` `new` 和 `operator` `delete` 只适合用来分配单一对象。Arrays 所用的内存由 `operator` `new`&#91;&#93;分配出来，并由 `operator` `delete`&#91;&#93;归还（注意两个函数名称中的&#91;&#93;）。除非特别表示，我所写的每一件关于 `operator` `new` 和 `operator` `delete` 的事也都适用于 `operator` `new`&#91;&#93;和 `operator` `delete`&#91;&#93;。

最后请注意，STL 容器所使用的 heap 内存是由容器所拥有的分配器对象（`allocator` objects）管理，不是被 `new` 和 `delete` 直接管理。本章并不讨论 STL 分配器。

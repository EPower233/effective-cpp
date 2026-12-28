# 第 5 章　实现

Implementations

大多数情况下，适当提出你的 classes（和 `class` templates）定义以及 functions（和 `function` templates）声明，是花费最多心力的两件事。一旦正确完成它们，相应的实现大多直截了当。尽管如此，还是有些东西需要小心。太快定义变量可能造成效率上的拖延；过度使用转型（casts）可能导致代码变慢又难维护，又招来微妙难解的错误；返回对象“内部数据之号码牌（handles）”可能会破坏封装并留给客户虚吊号码牌（dangling handles）；未考虑异常带来的冲击则可能导致资源泄漏和数据败坏；过度热心地 inlining 可能引起代码膨胀；过度耦合（coupling）则可能导致让人不满意的长建置时间（build times）。

所有这些问题都可避免。本章逐一解释各种做法。

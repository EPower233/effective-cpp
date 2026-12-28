# 第 7 章　模板与泛型编程

Templates and Generic Programming

C++ templates 的最初发展动机很直接：让我们得以建立“类型安全”（type-safe）的容器如 `vector`，`list` 和 `map`。然而当愈多人用上 templates，他们发现 templates 有能力完成愈多可能的变化。容器当然很好，但泛型编程（generic programming）-写出的代码和其所处理的对象类型彼此独立—更好。STL 算法如 `for_each`,`find` 和 `merge` 就是这一类编程的成果。最终人们发现，C++`template` 机制自身是一部完整的图灵机（Turing-complete）：它可以被用来计算任何可计算的值。于是导出了模板元编程（`template` metaprogramming），创造出“在 C++ 编译器内执行并于编译完成时停止执行”的程序。近来这些日子，容器反倒只成为 C++`template` 馅饼上的一小部分。然而尽管 `template` 的应用如此宽广，有一组核心观念一直支撑着所有基于 `template` 的编程。那些观念便是本章焦点。

本章无法使你变成一个专家级的 `template` 程序员，但可以使你成为一个比较好的 `template` 程序员。本章也会给你必要信息，使你能够扩展你的 `template` 编程，到达你所渴望的境界。

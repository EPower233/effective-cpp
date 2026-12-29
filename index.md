---
layout: doc
title: "Effective C++"
pageClass: book-frontispiece
sidebar: false
aside: false
outline: false
prev: false
next: false
comment: false
---

<div class="book-folio">
<header class="folio-title">
<figure id="book-cover" class="folio-cover">

![Effective C++ 封面](/figures/effective-cpp/en/cover.jpeg)

</figure>
<div class="folio-byline">
<span class="folio-edition">中英双语</span>
<h1 lang="en">Effective C++</h1>
<p>第三版 · 55 个条款</p>
<span class="folio-author" lang="en">Scott Meyers</span>
</div>
<div class="folio-actions">

[从第 1 条读起](zh/item-01.md) [Start with Item 1](en/item-01.md)

</div>
<div id="book-resume"></div>
</header>
<nav id="book-contents" class="folio-index" aria-label="全书目录">
<div class="folio-head">
<h2>全书目录</h2>

[中文目录](zh/index.md) [English contents](en/index.md)

</div>
<div class="folio-entry">
<div class="chapter-pair"><span>01</span><a href="./zh/chapter-01.html">让自己习惯 C++</a><a lang="en" href="./en/chapter-01.html">Accustoming Yourself to C++</a></div>
<details>
<summary aria-label="第 01 章，条款 1 至 4">条款 1–4</summary>
<div class="item-pair"><span>01</span><a href="./zh/item-01.html">视 C&#43;&#43; 为一个语言联邦</a><a lang="en" href="./en/item-01.html">View C&#43;&#43; as a federation of languages&#46;</a></div>
<div class="item-pair"><span>02</span><a href="./zh/item-02.html">尽量以 const，enum，inline 替换 &#35;define</a><a lang="en" href="./en/item-02.html">Prefer consts&#44; enums&#44; and inlines to &#35;defines&#46;</a></div>
<div class="item-pair"><span>03</span><a href="./zh/item-03.html">尽可能使用 const</a><a lang="en" href="./en/item-03.html">Use const whenever possible&#46;</a></div>
<div class="item-pair"><span>04</span><a href="./zh/item-04.html">确定对象被使用前已先被初始化</a><a lang="en" href="./en/item-04.html">Make sure that objects are initialized before they’re used&#46;</a></div>
</details>
</div>
<div class="folio-entry">
<div class="chapter-pair"><span>02</span><a href="./zh/chapter-02.html">构造／析构／赋值运算</a><a lang="en" href="./en/chapter-02.html">Constructors, Destructors, and Assignment Operators</a></div>
<details>
<summary aria-label="第 02 章，条款 5 至 12">条款 5–12</summary>
<div class="item-pair"><span>05</span><a href="./zh/item-05.html">了解 C&#43;&#43; 默默编写并调用哪些函数</a><a lang="en" href="./en/item-05.html">Know what functions C&#43;&#43; silently writes and calls&#46;</a></div>
<div class="item-pair"><span>06</span><a href="./zh/item-06.html">若不想使用编译器自动生成的函数，就该明确拒绝</a><a lang="en" href="./en/item-06.html">Explicitly disallow the use of compiler&#45;generated functions you do not want&#46;</a></div>
<div class="item-pair"><span>07</span><a href="./zh/item-07.html">为多态基类声明 virtual 析构函数</a><a lang="en" href="./en/item-07.html">Declare destructors virtual in polymorphic base classes&#46;</a></div>
<div class="item-pair"><span>08</span><a href="./zh/item-08.html">别让异常逃离析构函数</a><a lang="en" href="./en/item-08.html">Prevent exceptions from leaving destructors&#46;</a></div>
<div class="item-pair"><span>09</span><a href="./zh/item-09.html">绝不在构造和析构过程中调用 virtual 函数</a><a lang="en" href="./en/item-09.html">Never call virtual functions during construction or destruction&#46;</a></div>
<div class="item-pair"><span>10</span><a href="./zh/item-10.html">令 operator&#61; 返回一个 reference to &#42;this</a><a lang="en" href="./en/item-10.html">Have assignment operators return a reference to &#42;this&#46;</a></div>
<div class="item-pair"><span>11</span><a href="./zh/item-11.html">在 operator&#61; 中处理“自我赋值”</a><a lang="en" href="./en/item-11.html">Handle assignment to self in operator&#61;&#46;</a></div>
<div class="item-pair"><span>12</span><a href="./zh/item-12.html">复制对象时勿忘其每一个成分</a><a lang="en" href="./en/item-12.html">Copy all parts of an object&#46;</a></div>
</details>
</div>
<div class="folio-entry">
<div class="chapter-pair"><span>03</span><a href="./zh/chapter-03.html">资源管理</a><a lang="en" href="./en/chapter-03.html">Resource Management</a></div>
<details>
<summary aria-label="第 03 章，条款 13 至 17">条款 13–17</summary>
<div class="item-pair"><span>13</span><a href="./zh/item-13.html">以对象管理资源</a><a lang="en" href="./en/item-13.html">Use objects to manage resources&#46;</a></div>
<div class="item-pair"><span>14</span><a href="./zh/item-14.html">在资源管理类中小心 copying 行为</a><a lang="en" href="./en/item-14.html">Think carefully about copying behavior in resource&#45;managing classes&#46;</a></div>
<div class="item-pair"><span>15</span><a href="./zh/item-15.html">在资源管理类中提供对原始资源的访问</a><a lang="en" href="./en/item-15.html">Provide access to raw resources in resource&#45;managing classes&#46;</a></div>
<div class="item-pair"><span>16</span><a href="./zh/item-16.html">成对使用 new 和 delete 时要采取相同形式</a><a lang="en" href="./en/item-16.html">Use the same form in corresponding uses of new and delete&#46;</a></div>
<div class="item-pair"><span>17</span><a href="./zh/item-17.html">以独立语句将 newed 对象置入智能指针</a><a lang="en" href="./en/item-17.html">Store newed objects in smart pointers in standalone statements&#46;</a></div>
</details>
</div>
<div class="folio-entry">
<div class="chapter-pair"><span>04</span><a href="./zh/chapter-04.html">设计与声明</a><a lang="en" href="./en/chapter-04.html">Designs and Declarations</a></div>
<details>
<summary aria-label="第 04 章，条款 18 至 25">条款 18–25</summary>
<div class="item-pair"><span>18</span><a href="./zh/item-18.html">让接口容易被正确使用，不易被误用</a><a lang="en" href="./en/item-18.html">Make interfaces easy to use correctly and hard to use incorrectly&#46;</a></div>
<div class="item-pair"><span>19</span><a href="./zh/item-19.html">设计 class 犹如设计 type</a><a lang="en" href="./en/item-19.html">Treat class design as type design&#46;</a></div>
<div class="item-pair"><span>20</span><a href="./zh/item-20.html">宁以 pass&#45;by&#45;reference&#45;to&#45;const 替换 pass&#45;by&#45;value</a><a lang="en" href="./en/item-20.html">Prefer pass&#45;by&#45;reference&#45;to&#45;const to pass&#45;by&#45;value&#46;</a></div>
<div class="item-pair"><span>21</span><a href="./zh/item-21.html">必须返回对象时，别妄想返回其 reference</a><a lang="en" href="./en/item-21.html">Don’t try to return a reference when you must return an object&#46;</a></div>
<div class="item-pair"><span>22</span><a href="./zh/item-22.html">将成员变量声明为 private</a><a lang="en" href="./en/item-22.html">Declare data members private&#46;</a></div>
<div class="item-pair"><span>23</span><a href="./zh/item-23.html">宁以 non&#45;member、non&#45;friend 替换 member 函数</a><a lang="en" href="./en/item-23.html">Prefer non&#45;member non&#45;friend functions to member functions&#46;</a></div>
<div class="item-pair"><span>24</span><a href="./zh/item-24.html">若所有参数皆需类型转换，请为此采用 non&#45;member 函数</a><a lang="en" href="./en/item-24.html">Declare non&#45;member functions when type conversions should apply to all parameters&#46;</a></div>
<div class="item-pair"><span>25</span><a href="./zh/item-25.html">考虑写出一个不抛异常的 swap 函数</a><a lang="en" href="./en/item-25.html">Consider support for a non&#45;throwing swap&#46;</a></div>
</details>
</div>
<div class="folio-entry">
<div class="chapter-pair"><span>05</span><a href="./zh/chapter-05.html">实现</a><a lang="en" href="./en/chapter-05.html">Implementations</a></div>
<details>
<summary aria-label="第 05 章，条款 26 至 31">条款 26–31</summary>
<div class="item-pair"><span>26</span><a href="./zh/item-26.html">尽可能延后变量定义式的出现时间</a><a lang="en" href="./en/item-26.html">Postpone variable definitions as long as possible&#46;</a></div>
<div class="item-pair"><span>27</span><a href="./zh/item-27.html">尽量少做转型动作</a><a lang="en" href="./en/item-27.html">Minimize casting&#46;</a></div>
<div class="item-pair"><span>28</span><a href="./zh/item-28.html">避免返回 handles 指向对象内部成分</a><a lang="en" href="./en/item-28.html">Avoid returning “handles” to object internals&#46;</a></div>
<div class="item-pair"><span>29</span><a href="./zh/item-29.html">为“异常安全”而努力是值得的</a><a lang="en" href="./en/item-29.html">Strive for exception&#45;safe code&#46;</a></div>
<div class="item-pair"><span>30</span><a href="./zh/item-30.html">透彻了解 inlining 的里里外外</a><a lang="en" href="./en/item-30.html">Understand the ins and outs of inlining&#46;</a></div>
<div class="item-pair"><span>31</span><a href="./zh/item-31.html">将文件间的编译依存关系降至最低</a><a lang="en" href="./en/item-31.html">Minimize compilation dependencies between files&#46;</a></div>
</details>
</div>
<div class="folio-entry">
<div class="chapter-pair"><span>06</span><a href="./zh/chapter-06.html">继承与面向对象设计</a><a lang="en" href="./en/chapter-06.html">Inheritance and Object-Oriented Design</a></div>
<details>
<summary aria-label="第 06 章，条款 32 至 40">条款 32–40</summary>
<div class="item-pair"><span>32</span><a href="./zh/item-32.html">确定你的 public 继承塑模出 is&#45;a 关系</a><a lang="en" href="./en/item-32.html">Make sure public inheritance models “is&#45;a&#46;”</a></div>
<div class="item-pair"><span>33</span><a href="./zh/item-33.html">避免遮掩继承而来的名称</a><a lang="en" href="./en/item-33.html">Avoid hiding inherited names&#46;</a></div>
<div class="item-pair"><span>34</span><a href="./zh/item-34.html">区分接口继承和实现继承</a><a lang="en" href="./en/item-34.html">Differentiate between inheritance of interface and inheritance of implementation&#46;</a></div>
<div class="item-pair"><span>35</span><a href="./zh/item-35.html">考虑 virtual 函数以外的其他选择</a><a lang="en" href="./en/item-35.html">Consider alternatives to virtual functions&#46;</a></div>
<div class="item-pair"><span>36</span><a href="./zh/item-36.html">绝不重新定义继承而来的 non&#45;virtual 函数</a><a lang="en" href="./en/item-36.html">Never redefine an inherited non&#45;virtual function&#46;</a></div>
<div class="item-pair"><span>37</span><a href="./zh/item-37.html">绝不重新定义继承而来的缺省参数值</a><a lang="en" href="./en/item-37.html">Never redefine a function’s inherited default parameter value&#46;</a></div>
<div class="item-pair"><span>38</span><a href="./zh/item-38.html">通过复合塑模出 has&#45;a 或“根据某物实现出”</a><a lang="en" href="./en/item-38.html">Model “has&#45;a” or “is&#45;implemented&#45;in&#45;terms&#45;of” through composition&#46;</a></div>
<div class="item-pair"><span>39</span><a href="./zh/item-39.html">明智而审慎地使用 private 继承</a><a lang="en" href="./en/item-39.html">Use private inheritance judiciously&#46;</a></div>
<div class="item-pair"><span>40</span><a href="./zh/item-40.html">明智而审慎地使用多重继承</a><a lang="en" href="./en/item-40.html">Use multiple inheritance judiciously&#46;</a></div>
</details>
</div>
<div class="folio-entry">
<div class="chapter-pair"><span>07</span><a href="./zh/chapter-07.html">模板与泛型编程</a><a lang="en" href="./en/chapter-07.html">Templates and Generic Programming</a></div>
<details>
<summary aria-label="第 07 章，条款 41 至 48">条款 41–48</summary>
<div class="item-pair"><span>41</span><a href="./zh/item-41.html">了解隐式接口和编译期多态</a><a lang="en" href="./en/item-41.html">Understand implicit interfaces and compile&#45;time polymorphism&#46;</a></div>
<div class="item-pair"><span>42</span><a href="./zh/item-42.html">了解 typename 的双重意义</a><a lang="en" href="./en/item-42.html">Understand the two meanings of typename&#46;</a></div>
<div class="item-pair"><span>43</span><a href="./zh/item-43.html">学习处理模板化基类内的名称</a><a lang="en" href="./en/item-43.html">Know how to access names in templatized base classes&#46;</a></div>
<div class="item-pair"><span>44</span><a href="./zh/item-44.html">将与参数无关的代码抽离 templates</a><a lang="en" href="./en/item-44.html">Factor parameter&#45;independent code out of templates&#46;</a></div>
<div class="item-pair"><span>45</span><a href="./zh/item-45.html">运用成员函数模板接受所有兼容类型</a><a lang="en" href="./en/item-45.html">Use member function templates to accept “all compatible types&#46;”</a></div>
<div class="item-pair"><span>46</span><a href="./zh/item-46.html">需要类型转换时请为模板定义非成员函数</a><a lang="en" href="./en/item-46.html">Define non&#45;member functions inside templates when type conversions are desired&#46;</a></div>
<div class="item-pair"><span>47</span><a href="./zh/item-47.html">请使用 traits classes 表现类型信息</a><a lang="en" href="./en/item-47.html">Use traits classes for information about types&#46;</a></div>
<div class="item-pair"><span>48</span><a href="./zh/item-48.html">认识 template 元编程</a><a lang="en" href="./en/item-48.html">Be aware of template metaprogramming&#46;</a></div>
</details>
</div>
<div class="folio-entry">
<div class="chapter-pair"><span>08</span><a href="./zh/chapter-08.html">定制 new 和 delete</a><a lang="en" href="./en/chapter-08.html">Customizing new and delete</a></div>
<details>
<summary aria-label="第 08 章，条款 49 至 52">条款 49–52</summary>
<div class="item-pair"><span>49</span><a href="./zh/item-49.html">了解 new&#45;handler 的行为</a><a lang="en" href="./en/item-49.html">Understand the behavior of the new&#45;handler&#46;</a></div>
<div class="item-pair"><span>50</span><a href="./zh/item-50.html">了解 new 和 delete 的合理替换时机</a><a lang="en" href="./en/item-50.html">Understand when it makes sense to replace new and delete&#46;</a></div>
<div class="item-pair"><span>51</span><a href="./zh/item-51.html">编写 new 和 delete 时需固守常规</a><a lang="en" href="./en/item-51.html">Adhere to convention when writing new and delete&#46;</a></div>
<div class="item-pair"><span>52</span><a href="./zh/item-52.html">写了 placement new 也要写 placement delete</a><a lang="en" href="./en/item-52.html">Write placement delete if you write placement new&#46;</a></div>
</details>
</div>
<div class="folio-entry">
<div class="chapter-pair"><span>09</span><a href="./zh/chapter-09.html">杂项讨论</a><a lang="en" href="./en/chapter-09.html">Miscellany</a></div>
<details>
<summary aria-label="第 09 章，条款 53 至 55">条款 53–55</summary>
<div class="item-pair"><span>53</span><a href="./zh/item-53.html">不要轻忽编译器的警告</a><a lang="en" href="./en/item-53.html">Pay attention to compiler warnings&#46;</a></div>
<div class="item-pair"><span>54</span><a href="./zh/item-54.html">让自己熟悉包括 TR1 在内的标准程序库</a><a lang="en" href="./en/item-54.html">Familiarize yourself with the standard library&#44; including TR1&#46;</a></div>
<div class="item-pair"><span>55</span><a href="./zh/item-55.html">让自己熟悉 Boost</a><a lang="en" href="./en/item-55.html">Familiarize yourself with Boost&#46;</a></div>
</details>
</div>
<div class="folio-refs">

[导读](./zh/introduction.md) [中英简繁术语对照](./zh/glossary.md) [附录 A](./zh/appendix-a.md) [附录 B](./zh/appendix-b.md) [索引](./zh/index-terms.md)

</div>
</nav>
</div>

<style src="./.vitepress/theme/frontispiece.css"></style>

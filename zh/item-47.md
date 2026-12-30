# 条款 47　请使用 traits classes 表现类型信息

Use traits classes for information about types.

STL 主要由“用以表现容器、迭代器和算法”的 templates 构成，但也覆盖若干工具性 templates，其中一个名为 `advance`，用来将某个迭代器移动某个给定距离：

```cpp
template <typename IterT, typename DistT>  // 将迭代器向前移动d单位。
void advance(IterT& iter, DistT d);        // 如果d<0则向后移动。
```

观念上 `advance` 只是做 `iter`+=d 动作，但其实不可以全然那么实践，因为只有 random access（随机访问）迭代器才支持+=操作。面对其他威力不那么强大的迭代器种类，`advance` 必须反复施行++ 或--，共 d 次。

嗯，你不记得你的 STL 迭代器分类（categories）了吗？没关系，让我们来一次迷你回顾。STL 共有 5 种迭代器分类，对应于它们支持的操作。nput 迭代器只能向前移动，一次一步，客户只可读取（不能涂写）它们所指的东西，而且只能读取一次。它们模仿指向输入文件的阅读指针（read pointer）；C++ 程序库中的 istream&#95;iterators 是这一分类的代表。Output 迭代器情况类似，但一切只为输出：它们只向前移动，一次一步，客户只可涂写它们所指的东西，而且只能涂写一次。它们模仿指向输出文件的涂写指针（write pointer）；ostream&#95;iterators 是这一分类的代表。这是威力最小的两个迭代器分类。由于这两类都只能向前移动，而且只能读或写其所指物最多一次，所以它们只适合“一次性操作算法”（one-pass algorithms）。

另一个威力比较强大的分类是 `forward` 迭代器。这种迭代器可以做前述两种分类所能做的每一件事，而且可以读或写其所指物一次以上。这使得它们可施行于多次性操作算法（multi-pass algorithms）。STL 并未提供单向 linked `list`，但某些程序库有（通常名为 `slist`），而指入这种容器的迭代器就是属于 `forward` 迭代器。指入 TR1 hashed 容器（见[条款 54](./item-54.md)）的也可能是这一分类。（译注：这里说“可能”是因为 hashed 容器的迭代器可为单向也可为双向，取决于实现版本。）

Bidirectional 迭代器比上一个分类威力更大：它除了可以向前移动，还可以向后移动。STL 的 `list` 迭代器就属于这一分类，`set`，`multiset`，`map` 和 `multimap` 的迭代器也都是这一分类。

最有威力的迭代器当属 random access 迭代器。这种迭代器比上一个分类威力更大的地方在于它可以执行“迭代器算术”，也就是它可以在常量时间内向前或向后跳跃任意距离。这样的算术很类似指针算术，那并不令人惊讶，因为 random access 迭代器正是以内置（原始）指针为榜样，而内置指针也可被当做 random access 迭代器使用。`vector`,`deque` 和 `string` 提供的迭代器都是这一分类。

对于这 5 种分类，C++ 标准程序库分别提供专属的卷标结构（tag `struct`）加以确认：

```cpp
struct input_iterator_tag {};

struct output_iterator_tag {};

struct forward_iterator_tag : public input_iterator_tag {};

struct bidirectional_iterator_tag : public forward_iterator_tag {};

struct random_access_iterator_tag : public bidirectional_iterator_tag {};
```

这些 structs 之间的继承关系是有效的 is-a 关系（见[条款 32](./item-32.md)）：是的，所有 `forward` 迭代器都是 input 迭代器，依此类推。很快我们会看到这个继承关系的效力。

现在回到 `advance` 函数。我们已经知道 STL 迭代器有着不同的能力，实现 `advance` 的策略之一是采用“最低但最普及”的迭代器能力，以循环反复递增或递减迭代器。然而这种做法耗费线性时间。我们知道 random access 迭代器支持迭代器算术运算，只耗费常量时间，因此如果面对这种迭代器，我们希望运用其优势。

我们真正希望的是以这种方式实现 `advance`：

```cpp
template<typename IterT, typename DistT>
void advance(IterT& iter, DistT d)
{
  if (iter is a random access iterator) {
    iter += d;                           // 针对randomaccess选代器使用选代器算术运算
  }
  else {
    if (d >= 0) { while (d--) ++iter; }  // 针对其他选代器分类
    else { while (d++) --iter; }         // 反复调用++或--
  }
}
```

这种做法首先必须判断 `iter` 是否为 random access 迭代器，也就是说需要知道类型 `IterT` 是否为 random access 迭代器分类。换句话说我们需要取得类型的某些信息。那就是 traits 让你得以进行的事：它们允许你在编译期间取得某些类型信息。

Traits 并不是 C++ 关键字或一个预先定义好的构件；它们是一种技术，也是一个 C++ 程序员共同遵守的协议。这个技术的要求之一是，它对内置（built-in）类型和用户自定义（user-defined）类型的表现必须一样好。举个例子，如果上述 `advance` 收到的实参是一个指针（例如 `const` `char`&#42;）和一个 `int`，上述 `advance` 仍然必须有效运作，那意味 traits 技术必须也能够施行于内置类型如指针身上。

“traits 必须能够施行于内置类型”意味“类型内的嵌套信息（nesting information）”这种东西出局了，因为我们无法将信息嵌套于原始指针内。因此类型的 traits 信息必须位于类型自身之外。标准技术是把它放进一个 `template` 及其一或多个特化版本中。这样的 templates 在标准程序库中有若干个，其中针对迭代器者被命名为 `iterator_traits`:

```cpp
template <typename IterT>  // template，用来处理
struct iterator_traits;    // 选代器分类的相关信息
```

如你所见，`iterator_traits` 是个 `struct`。是的，习惯上 traits 总是被实现为 structs，但它们却又往往被称为 traits classes。

`iterator_traits` 的运作方式是，针对每一个类型 `IterT`，在 `struct` `iterator_traits`&lt;`IterT`&gt; 内一定声明某个 `typedef` 名为 `iterator_category`。这个 `typedef` 用来确认 `IterT` 的迭代器分类。

`iterator_traits` 以两个部分实现上述所言。首先它要求每一个“用户自定义的迭代器类型”必须嵌套一个 `typedef`，名为 `iterator_category`，用来确认适当的卷标结构（tag `struct`）。例如 `deque` 的迭代器可随机访问，所以一个针对 `deque` 迭代器而设计的 `class` 看起来会是这样子：

```cpp
template <...>  // 略而未写template参数
class deque {
public:
  class iterator {
  public:
    typedef random_access_iterator_tag iterator_category;
    ...
  };
  ...
};
```

`list` 的迭代器可双向行进，所以它们应该是这样：

```cpp
template <...>
class list {
public:
  class iterator {
  public:
    typedef bidirectional_iterator_tag iterator_category;
    ...
  };
  ...
};
```

至于 `iterator_traits`，只是鹦鹉学舌般地响应 `iterator` `class` 的嵌套式 `typedef`：

```cpp
// 类型IterT的iterator_category其实就是用来表现“IterT说它自己是什么”。
// 关于“typedeftypename”的运用，见条款42。
template <typename IterT>
struct iterator_traits {
  typedef typename IterT::iterator_category iterator_category;
  ...
};
```

这对用户自定义类型行得通，但对指针（也是一种迭代器）行不通，因为指针不可能嵌套 `typedef`。`iterator_traits` 的第二部分如下，专门用来对付指针。

为了支持指针迭代器，`iterator_traits` 特别针对指针类型提供一个偏特化版本（partial `template` specialization）。由于指针的行径与 random access 迭代器类似，所以 `iterator_traits` 为指针指定的迭代器类型是：

```cpp
template <typename IterT>       // template 偏特化
struct iterator_traits<IterT*>  // 针对内置指针
{
  typedef random_access_iterator_tag iterator_category;
  ...
};
```

现在，你应该知道如何设计并实现一个 traits `class` 了：

- 确认若干你希望将来可取得的类型相关信息。例如对迭代器而言，我们希望将来可取得其分类（category）。

- 为该信息选择一个名称（例如 `iterator_category`）。

- 提供一个 `template` 和一组特化版本（例如稍早说的 `iterator_traits`），内含你希望支持的类型相关信息。

好，现在有了 `iterator_traits`（实际上是 `std::iterator_traits`，因为它是 C++ 标准程序库的一部分），我们可以对 `advance` 实践先前的伪码（pseudocode）：

```cpp
template<typename IterT, typename DistT>
void advance(IterT& iter, DistT d)
{
  if (typeid(typename std::iterator_traits<IterT>::iterator_category)
      == typeid(std::random_access_iterator_tag))
    ...
}
```

虽然这看起来前景光明，其实并非我们想要。首先它会导致编译问题，但我将在[条款 48](./item-48.md) 才探讨这一点，此刻有更根本的问题要考虑。`IterT` 类型在编译期间获知，所以 `iterator_traits`&lt;`IterT`&gt;::`iterator_category` 也可在编译期间确定。但 `if` 语句却是在运行期才会核定。为什么将可在编译期完成的事延到运行期才做呢？这不仅浪费时间，也造成可执行文件膨胀。

我们真正想要的是一个条件式（也就是一个 `if`...`else` 语句）判断“编译期核定成功"之类型。恰巧 C++ 有一个取得这种行为的办法，那就是重载（overloading）。

当你重载某个函数 f，你必须详细叙述各个重载件的参数类型。当你调用 f，编译器便根据传来的实参选择最适当的重载件。编译器的态度是“如果这个重载件最匹配传递过来的实参，就调用这个 f；如果那个重载件最匹配，就调用那个 f；如果第三个 f 最匹配，就调用第三个 f！”依此类推。看到了吗，这正是一个针对类型而发生的“编译期条件句”。为了让 `advance` 的行为如我们所期望，我们需要做的是产生两版重载函数，内含 `advance` 的本质内容，但各自接受不同类型的 `iterator_category` 对象。我将这两个函数取名为 `doAdvance`：

```cpp
template <typename IterT, typename DistT>  // 这份实现用于
void doAdvance(IterT& iter,
               DistT  d,                         // randomaccess
               std::random_access_iterator_tag)  // 选代器
{
  iter += d;
}

template <typename IterT, typename DistT>  // 这份实现用于
void doAdvance(IterT& iter,
               DistT  d,                         // bidirectional
               std::bidirectional_iterator_tag)  // 迭代器
{
  if (d >= 0) {
    while (d--) ++iter;
  } else {
    while (d++) --iter;
  }
}

template <typename IterT, typename DistT>  // 这份实现用于
void doAdvance(IterT& iter,
               DistT  d,  // input选代器
               std::input_iterator_tag) {
  if (d < 0) {
    throw std::out_of_range("Negative distance");  // 详下
  }
  while (d--) ++iter;
}
```

由于 `forward_iterator_tag` 继承自 `input_iterator_tag`，所以上述 `doAdvance` 的 `input_iterator_tag` 版本也能够处理 `forward` 迭代器。这是 `iterator_tag` structs 继承关系带来的一项红利。实际上这也是 `public` 继承带来的部分好处：针对 base `class` 编写的代码用于 derived `class` 身上也行得通。

`advance` 函数规范说，如果面对的是 random access 和 bidirectional 迭代器，则接受正距离和负距离；但如果面对的是 `forward` 或 input 迭代器，则移动负距离会导致不明确（未定义）行为。我所检验过的实现码都假设 d 不为负，于是直接进入一个长的循环选代，等待计数器降为 0。上述代码中我以抛出异常取而代之。两种做法都有根据，但“无法预言发生何事”是“不明确行为”之祸源所在。有了这些 `doAdvance` 重载版本，`advance` 需要做的只是调用它们并额外传递一个对象，后者必须带有适当的迭代器分类。于是编译器运用重载解析机制（overloading resolution）调用适当的实现代码：

```cpp
template <typename IterT, typename DistT>
void advance(IterT& iter, DistT d) {
  doAdvance(  // 调用的doAdvance版本
      iter,
      d,        // 对iter之选代器分类而言
      typename  // 必须是适当的。
      std::iterator_traits<IterT>::iterator_category());
}
```

现在我们可以总结如何使用一个 traits `class` 了：

- 建立一组重载函数（身份像劳工）或函数模板（例如 `doAdvance`），彼此间的差异只在于各自的 traits 参数。令每个函数实现码与其接受之 traits 信息相应和。

- 建立一个控制函数（身份像工头）或函数模板（例如 `advance`），它调用上述那些“劳工函数”并传递 traits `class` 所提供的信息。Traits 广泛用于标准程序库。其中当然有上述讨论的 `iterator_traits`，除了供应 `iterator_category` 还供应另四份迭代器相关信息（其中最有用的是 `value_type`，见[条款 42](./item-42.md)）。此外还有 `char_traits` 用来保存字符类型的相关信息，以及 `numeric_limits` 用来保存数值类型的相关信息，例如某数值类型可表现之最小值和最大值等等；命名为 `numeric_limits` 有点让人惊讶，因为 traits classes 的名称常以“traits”结束，但 `numeric_limits` 却没有遵守这种风格。

TR1（[条款 54](./item-54.md)）导入许多新的 traits classes 用以提供类型信息，包括 is&#95;fundamental&lt;T&gt;（判断 T 是否为内置类型），is&#95;array&lt;T&gt;（判断 T 是否为数组类型），以及 is&#95;base&#95;of&lt;`T1`，`T2`&gt;（`T1` 和 `T2` 相同，抑或 `T1` 是 `T2` 的 base `class`）。总计 TR1 一共为标准 C++ 添加了 50 个以上的 traits classes。

## 请记住

- Traits classes 使得“类型相关信息”在编译期可用。它们以 templates 和“templates 特化”完成实现。

- 整合重载技术（overloading）后，traits classes 有可能在编译期对类型执行 `if`...`else` 测试。

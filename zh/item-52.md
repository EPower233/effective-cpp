# 条款 52　写了 placement new 也要写 placement delete

Write placement delete if you write placement new.

placement `new` 和 placement `delete` 并非 C++ 兽栏中最常见的动物，如果你不熟悉它们，不要感到挫折或忧虑。回忆[条款 16](./item-16.md) 和 17，当你写一个 `new` 表达式像这样：

```cpp
Widget *pw = new Widget;
```

共有两个函数被调用：一个是用以分配内存的 `operator` `new`，一个是 `Widget` 的 `default` 构造函数。

假设其中第一个函数调用成功，第二个函数却抛出异常。既然那样，步骤一的内存分配所得必须取消并恢复旧观，否则会造成内存泄漏（memory leak）。在这个时候，客户没有能力归还内存，因为如果 widget 构造函数抛出异常，`pw` 尚未被赋值，客户手上也就没有指针指向该被归还的内存。取消步骤一并恢复旧观的责任因此落到 C++ 运行期系统身上。

运行期系统会高高兴兴地调用步骤一所调用的 `operator` `new` 的相应 `operator` `delete` 版本，前提当然是它必须知道哪一个（因为可能有许多个)`operator` `delete` 该被调用。如果目前面对的是拥有正常签名式（signature）的 `new` 和 `delete`，这并不是问题，因为正常的 `operator` `new`：

```cpp
void* operator new(std::size_t) throw(std::bad_alloc);
```

对应于正常的 `operator` `delete`：

```cpp
void operator delete(void *rawMemory) throw();   // global作用域中的正常签名式

void operator delete(void *rawMemory,
                     std::size_t size) throw();  // class作用域中典型的签名式.
```

因此，当你只使用正常形式的 `new` 和 `delete`，运行期系统毫无问题可以找出那个“知道如何取消 `new` 所作所为并恢复旧观”的 `delete`。然而当你开始声明非正常形式的 `operator` `new`，也就是带有附加参数的 `operator` `new`，“究竟哪一个 `delete` 伴随这个 `new`”的问题便浮现了。

举个例子，假设你写了一个 `class` 专属的 `operator` `new`，要求接受一个 `ostream`，用来志记（logged）相关分配信息，同时又写了一个正常形式的 `class` 专属 `operator` `delete`:

```cpp
class Widget {
public:
  ...

  static void* operator new(std::size_t size,
                           std::ostream& logStream)
    throw(std::bad_alloc);                              // 非正常形式的new

  static void operator delete(void *pMemory,
                            std::size_t size) throw();  // 正常的class专属delete
  ...
};
```

这个设计有问题，但在探讨原因之前，我们需要先绕道，扼要讨论若干术语。

如果 `operator` `new` 接受的参数除了一定会有的那个 `size_t` 之外还有其他，这便是个所谓的 placement `new`。因此，上述的 `operator` `new` 是个 placement 版本。众多 placement `new` 版本中特别有用的一个是“接受一个指针指向对象该被构造之处”，那样的 `operator` `new` 长相如下：

```cpp
void* operator new(std::size_t, void* pMemory) throw();  // placement new
```

这个版本的 `new` 已被纳入 C++ 标准程序库，你只要 #include&lt;`new`&gt; 就可以取用它。这个 `new` 的用途之一是负责在 `vector` 的未使用空间上创建对象。它同时也是最早的 placement `new` 版本。实际上它正是这个函数的命名根据：一个特定位置上的 `new`。以上说明意味术语 placement `new` 有多重定义。当人们谈到 placement `new`，大多数时候他们谈的是此一特定版本，也就是“唯一额外实参是个 `void`&#42;”，少数时候才是指接受任意额外实参之 `operator` `new`。上下文语境往往也能够使意义不明确的含糊话语清晰起来，但了解这一点相当重要：一般性术语“placement `new`”意味带任意额外参数的 `new`，因为另一个术语“placement `delete`”直接派生自它。稍后我们即将遭遇后者。

现在让我们回到 widgetclass 的声明式，也就是先前我说设计有问题的那个。这里的技术困难在于，那个 `class` 将引起微妙的内存泄漏。考虑以下客户代码，它在动态创建一个 widget 时将相关的分配信息志记（logs）于 `cerr`：

```cpp
Widget *pw = new (std::cerr) Widget;  // 调用operatornew并传递cerr为其
                                      // ostream实参；这个动作会在widget
                                      // 构造函数抛出异常时泄漏内存
```

再说一次，如果内存分配成功，而 `Widget` 构造函数抛出异常，运行期系统有责任取消 `operator` `new` 的分配并恢复旧观。然而运行期系统无法知道真正被调用的那个 `operator` `new` 如何运作，因此它无法取消分配并恢复旧观，所以上述做法行不通。取而代之的是，运行期系统寻找“参数个数和类型都与 `operator` `new` 相同”的某个 `operator` `delete`。如果找到，那就是它的调用对象。既然这里的 `operator` `new` 接受类型为 `ostream`&的额外实参，所以对应的 `operator` `delete` 就应该是：

```cpp
void operator delete(void*, std::ostream&) throw();
```

类似于 `new` 的 placement 版本，`operator` `delete` 如果接受额外参数，便称为 placement deletes。现在，既然 `Widget` 没有声明 placement 版本的 `operator` `delete`，所以运行期系统不知道如何取消并恢复原先对 placement `new` 的调用。于是什么也不做。本例之中如果 widget 构造函数抛出异常，不会有任何 `operator` `delete` 被调用（那当然不妙）。

规则很简单：如果一个带额外参数的 `operator` `new` 没有“带相同额外参数”的对应版 `operator` `delete`，那么当 `new` 的内存分配动作需要取消并恢复旧观时就没有任何 `operator` `delete` 会被调用。因此，为了消稍早代码中的内存泄漏，`Widget` 有必要声明一个 placement `delete`，对应于那个有志记功能（logging）的*placement* `new`：

```cpp
class Widget {
public:
  ...
  static void* operator new(std::size_t size, std::ostream& logStream)
    throw(std::bad_alloc);
  static void operator delete(void *pMemory) throw();

  static void operator delete(void *pMemory, std::ostream& logStream)
    throw();

  ...
};
```

这样改变之后，如果以下语句引发 `Widget` 构造函数抛出异常：

```cpp
Widget *pw = new (std::cerr) Widget;  // 一如以往，但这次不再泄漏
```

对应的 placement `delete` 会被自动调用，让 widget 有机会确保不泄漏任何内存。

然而如果没有抛出异常（通常如此），而客户代码中有个对应的 `delete`，会发生什么事：

```cpp
delete pw;  // 调用正常的operatordelete
```

就如上一行注释所言，调用的是正常形式的 `operator` `delete`，而非其 placement 版本。placement `delete` 只有在“伴随 placement `new` 调用而触发的构造函数”出现异常时才会被调用。对着一个指针（例如上述的 `pw`）施行 `delete` 绝不会导致调用 placement `delete`。不，绝对不会。

这意味如果要对所有与 placement `new` 相关的内存泄漏宣战，我们必须同时提供一个正常的 `operator` `delete`（用于构造期间无任何异常被抛出）和一个 placement 版本（用于构造期间有异常被抛出）。后者的额外参数必须和 `operator` `new` 一样。只要这样做，你就再也不会因为难以察觉的内存泄漏而失眠。唔，至少不是本条款所说的这些难以察觉的内存泄漏。

附带一提，由于成员函数的名称会掩盖其外围作用域中的相同名称（见[条款 33](./item-33.md)），你必须小心避免让 `class` 专属的 news 掩盖客户期望的其他 news（包括正常版本）。假设你有一个 base `class`，其中声明唯一个 placement `operator new`，客户端会发现他们无法使用正常形式的 `new`：

```cpp
class Base {
public:
  ...

  static void* operator new(std::size_t size,
                           std::ostream& logStream)
    throw(std::bad_alloc);  // 这个new会遮掩正常的global形式
  ...
};

Base *pb = new Base;              // 错误！因为正常形式的operatornew被掩盖.

Base *pb = new (std::cerr) Base;  // 正确，调用Base的placementnew.
```

同样道理，derived classes 中的 `operator` news 会掩盖 global 版本和继承而得的 `operator` `new` 版本：

```cpp
class Derived: public Base {                   // 继承自先前的Base
public:
  ...

  static void* operator new(std::size_t size)  // 重新声明正常形式的
    throw(std::bad_alloc);                     // 形式的new

  ...
};

Derived *pd = new (std::clog) Derived;         // 错误！因为Base的
                                               // placementnew被掩盖了。

Derived *pd = new Derived;                     // 没问题，调用Derived的
                                               // operator new.
```

[条款 33](./item-33.md) 更详细地讨论了这种名称遮掩问题。对于撰写内存分配函数，你需要记住的是，缺省情况下 C++ 在 global 作用域内提供以下形式的 `operator` `new`：

```cpp
void* operator new(std::size_t) throw(std::bad_alloc);  // normalnew.

void* operator new(std::size_t, void*) throw();         // placementnew.

void* operator new(std::size_t,                         // nothrownew,
                    const std::nothrow_t&) throw();     // 见条款49。
```

如果你在 `class` 内声明任何 `operator` news，它会遮掩上述这些标准形式。除非你的意思就是要阻止 `class` 的客户使用这些形式，否则请确保它们在你所生成的任何定制型 `operator` `new` 之外还可用。对于每一个可用的 `operator` `new` 也请确定提供对应的 `operator` `delete`。如果你希望这些函数有着平常的行为，只要令你的 `class` 专属版本调用 global 版本即可。

完成以上所言的一个简单做法是，建立一个 base `class`，内含所有正常形式的 `new` 和 `delete`：

```cpp
class StandardNewDeleteForms {
public:
  // normal new/delete
  static void* operator new(std::size_t size) throw(std::bad_alloc)
  { return ::operator new(size); }

  static void operator delete(void* pMemory) throw()
  { ::operator delete(pMemory); }
  // placement new/delete
  static void* operator new(std::size_t size, void* ptr) throw()
  { return ::operator new(size, ptr); }

  static void operator delete(void* pMemory, void* ptr) throw()
  { return ::operator delete(pMemory, ptr); }

  // nothrow new/delete
  static void* operator new(std::size_t size, const std::nothrow_t& nt) throw()
  { return ::operator new(size, nt); }

  static void operator delete(void *pMemory, const std::nothrow_t&) throw()
  { ::operator delete(pMemory); }
};
```

凡是想以自定形式扩充标准形式的客户，可利用继承机制及 `using` 声明式（见[条款 33](./item-33.md)）取得标准形式：

```cpp
class Widget: public StandardNewDeleteForms {         // 继承标准形式
public:
  using StandardNewDeleteForms::operator new;         // 让这些形式可见
  using StandardNewDeleteForms::operator delete;

  static void* operator new(std::size_t size,         // 添加一个自定的
                           std::ostream& logStream)   // placement new
    throw(std::bad_alloc);

  static void operator delete(void *pMemory,          // 添加一个对应的
                            std::ostream& logStream)  // placementdelete
    throw();
  ...
};
```

## 请记住

- 当你写一个 placement `operator new`，请确定也写出了对应的 placement `operator` `delete`。如果没有这样做，你的程序可能会发生隐微而时断时续的内存泄漏。1 当你声明 placement `new` 和 placement `delete`，请确定不要无意识（非故意）地遮掩了它们的正常版本。

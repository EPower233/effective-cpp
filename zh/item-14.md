# 条款 14　在资源管理类中小心 copying 行为

Think carefully about copying behavior in resource-managing classes.

[条款 13](./item-13.md) 导入这样的观念：“资源取得时机便是初始化时机”Resource Acquisition Is Initialization;RAII），并以此作为“资源管理类”的脊柱，也描述了 `auto_ptr` 和 `tr1`::`shared_ptr` 如何将这个观念表现在 heap-based 资源上。然而并非所有资源都是 heap-based，对那种资源而言，像 `auto_ptr` 和 `tr1`::`shared_ptr` 这样的智能指针往往不适合作为资源掌管者（resource handlers）。既然如此，有可能偶而你会发现，你需要建立自己的资源管理类。

例如，假设我们使用 C API 函数处理类型为 `Mutex` 的互斥器对象（mutex objects），共有 `lock` 和 `unlock` 两函数可用：

```cpp
void lock(Mutex *pm);    // 锁定pm所指的互斥器.

void unlock(Mutex *pm);  // 将互斥器解除锁定.
```

为确保绝不会忘记将一个被锁住的 `Mutex` 解锁，你可能会希望建立一个 `class` 用来管理机锁。这样的 `class` 的基本结构由 RAII 守则支配，也就是“资源在构造期间获得，在析构期间释放”：

```cpp
class Lock {
public:
  explicit Lock(Mutex *pm)
  : mutexPtr(pm)
  { lock(mutexPtr); }  // 获得资源
  ~Lock() { unlock(mutexPtr); }  // 释放资源

private:
  Mutex *mutexPtr;
};
```

客户对 `Lock` 的用法符合 RAII 方式：

```cpp
Mutex m;        // 定义你需要的互斥器
                // 建立一个区块用来定义criticalsection

...

{

  Lock ml(&m);  // 锁定互斥器.
                // 执行criticalsection内的操作
                // 在区块最末尾，自动解除互斥器锁定.

  ...

}
```

这很好，但如果 `Lock` 对象被复制，会发生什么事？

```cpp
Lock ml1(&m);   // 锁定m

Lock ml2(ml1);  // 将ml1复制到ml2身上。这会发生什么事？
```

这是某个一般化问题的特定例子。那个一般化问题是每一位 RAII `class` 作者一定需要面对的：“当一个 RAII 对象被复制，会发生什么事？”大多数时候你会选择以下两种可能：

- 禁止复制。许多时候允许 RAII 对象被复制并不合理。对一个像 `Lock` 这样的 `class` 这是有可能的，因为很少能够合理拥有“同步化基础器物”（synchronization primitives）的复件（副本）。如果复制动作对 RAII `class` 并不合理，你便应该禁止之。[条款 6](./item-06.md) 告诉你怎么做：将 copying 操作声明为 `private`。对 `Lock` 而言看起来是这样：

```cpp
  class Lock: private Uncopyable {  // 禁止复制。见条款6。
  public:                           // 如前

    ...

  };
```

- 对底层资源祭出“引用计数法”（reference-count）。有时候我们希望保有资源，直到它的最后一个使用者（某对象）被销毁。这种情况下复制 RAII 对象时，应该将资源的“被引用数”递增。`tr1`::`shared_ptr` 便是如此。

通常只要内含一个 `tr1`::`shared_ptr` 成员变量，RAII classes 便可实现出 reference-counting copying 行为。如果前述的 `Lock` 打算使用 reference counting，它可以改变 `mutexPtr` 的类型，将它从 `Mutex`&#42;改为 `tr1`::`shared_ptr`&lt;`Mutex`&gt;。然而很不幸 `tr1`::`shared_ptr` 的缺省行为是“当引用次数为 0 时删除其所指物”，那不是我们所要的行为。当我们用上一个 `Mutex`，我们想要做的释放动作是解除锁定而非删除。

幸运的是 `tr1`::`shared_ptr` 允许指定所谓的“删除器”（deleter），那是一个函数或函数对象（`function` object），当引用次数为 0 时便被调用（此机能并不存在于 `auto_ptr`——它总是将其指针删除）。删除器对 `tr1`::`shared_ptr` 构造函数而言是可有可无的第二参数，所以代码看起来像这样：

```cpp
    class Lock {
    public:
      explicit Lock(Mutex *pm)               // 以某个Mutex初始化sharedptr
      : mutexPtr(pm, unlock)                 // 并以unlock函数为删除器.
      {

        lock(mutexPtr.get());                // 条款15谈到"get"
      }

    private:
      std::tr1::shared_ptr<Mutex> mutexPtr;  // 使用shared_ptr
                                             // 替换rawpointer
    };
```

请注意，本例的 `Lock` `class` 不再声明析构函数。因为没有必要。[条款 5](./item-05.md) 说过，`class` 析构函数（无论是编译器生成的，或用户自定的）会自动调用其 non-static 成员变量（本例为 `mutexPtr`）的析构函数。而 `mutexPtr` 的析构函数会在互斥器的引用次数为 0 时自动调用 `tr1`::`shared_ptr` 的删除器（本例为 `unlock`）。（当你阅读这个 `class` 的原始码，或许会感谢其中有一条注释指出：你并没有忘记析构，你只是倚赖了编译器生成的缺省行为。）

- 复制底部资源。有时候，只要你喜欢，可以针对一份资源拥有其任意数量的复件（副本）。而你需要“资源管理类”的唯一理由是，当你不再需要某个复件时确保它被释放。在此情况下复制资源管理对象，应该同时也复制其所包覆的资源。也就是说，复制资源管理对象时，进行的是“深度拷贝”。

某些标准字符串类型是由“指向 heap 内存”之指针构成（那内存被用来存放字符串的组成字符）。这种字符串对象内含一个指针指向一块 heap 内存。当这样一个字符串对象被复制，不论指针或其所指内存都会被制作出一个复件。这样的字符串展现深度复制（deep copying）行为。

- 转移底部资源的拥有权。某些罕见场合下你可能希望确保永远只有一个 RAII 对象指向一个未加工资源（raw resource），即使 RAII 对象被复制依然如此。此时资源的拥有权会从被复制物转移到目标物。一如[条款 13](./item-13.md) 所述，这是 `auto_ptr` 奉行的复制意义。

Copying 函数（包括 copy 构造函数和 copy assignment 操作符）有可能被编译器自动创建出来，因此除非编译器所生版本做了你想要做的事（[条款 5](./item-05.md) 提过其缺省行为），否则你得自己编写它们。某些情况下你或许也想支持这些函数的一般版本，这样的版本描述于[条款 45](./item-45.md)。

## 请记住

- 复制 RAII 对象必须一并复制它所管理的资源，所以资源的 copying 行为决定 RAII 对象的 copying 行为。

- 普遍而常见的 RAII `class` copying 行为是：抑制 copying、施行引用计数法（reference counting）。不过其他行为也都可能被实现。

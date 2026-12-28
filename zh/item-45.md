# 条款 45　运用成员函数模板接受所有兼容类型

Use member function templates to accept “all compatible types.”

所谓智能指针（Smart pointers）是“行为像指针”的对象，并提供指针没有的机能。例如[条款 13](./item-13.md) 曾经提及 `std::auto_ptr` 和 `tr1`::`shared_ptr` 如何能够被用来在正确时机自动删除 heap-based 资源。STL 容器的迭代器几乎总是智能指针；无疑地你不会奢望使用“++”将一个内置指针从 linked `list` 的某个节点移到另一个节点，但这在 `list`::iterators 身上办得到。

真实指针做得很好的-件事是，支持隐式转换（implicit conversions）。`Derived` `class` 指针可以隐式转换为 base `class` 指针，“指向 non-const 对象”的指针可以转换为“指向 `const` 对象”…等等。下面是可能发生于三层继承体系的一些转换：

```cpp
class Top { ... };
class Middle: public Top { ... };
class Bottom: public Middle { ... };

Top* pt1 = new Middle;                 // 将 Middle* 转换为 Top*
Top* pt2 = new Bottom;                 // 将 Bottom* 转换为 Top*
const Top* pct2 = pt1;                 // 将 Top* 转换为 const Top*
```

但如果想在用户自定的智能指针中模拟上述转换，稍稍有点麻烦。我们希望以下代码通过编译：

```cpp
template<typename T>
class SmartPtr {
public:                           // 智能指针通常
  explicit SmartPtr(T *realPtr);  // 以内置（原始）指针完成初始化
  ...
};

SmartPtr<Top> pt1 =               // 将SmartPtr<Middle>转换为
  SmartPtr<Middle>(new Middle);   // SmartPtr<Top>

SmartPtr<Top> pt2 =               // 将SmartPtr<Bottom>转换为
  SmartPtr<Bottom>(new Bottom);   // SmartPtr<Top>

SmartPtr<const Top> pct2 = pt1;   // 将SmartPtr<Top>转换为
                                  // SmartPtr<constTop>
```

但是，同一个 `template` 的不同具现体（instantiations）之间并不存在什么与生俱来的固有关系（译注：这里意指如果以带有 base-derived 关系的 B，D 两类型分别具现化某个 `template`，产生出来的两个具现体并不带有 base-derived 关系），所以编译器视 `SmartPtr`&lt;Middle&gt; 和 `SmartPtr`&lt;Top&gt; 为完全不同的 classes，它们之间的关系并不比...唔……并不比 `vector`&lt;`float`&gt; 和 widget 更密切，呵呵。为了获得我们希望获得的 `SmartPtr` classes 之间的转换能力，我们必须将它们明确地编写出来。Templates 和泛型编程（Generic Programming）

在上述智能指针实例中，每一个语句创建了一个新式智能指针对象，所以现在我们应该关注如何编写智能指针的构造函数，使其行为能够满足我们的转型需要。一个很具关键的观察结果是：我们永远无法写出我们需要的所有构造函数。在上述继承体系中，我们根据一个 `SmartPtr`&lt;Middle&gt; 或一个 `SmartPtr`&lt;Bottom&gt; 构造出一个 `SmartPtr`&lt;Top&gt;，但如果这个继承体系未来有所扩充，`SmartPtr`&lt;Top&gt; 对象又必须能够根据其他智能指针构造自己。假设日后添加了：

```cpp
class BelowBottom: public Bottom { ... };
```

我们因此必须令 `SmartPtr`&lt;BelowBottom&gt; 对象得以生成 `SmartPtr`&lt;Top&gt; 对象，但我们当然不希望一再修改 `SmartPtr` `template` 以满足此类需求。

就原理而言，此例中我们需要的构造函数数量没有止尽，因为一个 `template` 可被无限量具现化，以致生成无限量函数。因此，似乎我们需要的不是为 `SmartPtr` 写一个构造函数，而是为它写一个构造模板。这样的模板（templates）是所谓 member `function` templates（常简称为 member templates），其作用是为 `class` 生成函数：

```cpp
template<typename T>
class SmartPtr {
public:
  template<typename U>                 // membertemplate,
  SmartPtr(const SmartPtr<U>& other);  // 为了生成copy构造函数
  ...
};
```

以上代码的意思是，对任何类型 T 和任何类型 u，这里可以根据 `SmartPtr`&lt;U&gt; 生成一个 `SmartPtr`&lt;T&gt; 一—因为 `SmartPtr`&lt;T&gt; 有个构造函数接受个 `SmartPtr`&lt;U&gt; 参数。这一类构造函数根据对象 u 创建对象 t（例如根据 `SmartPtr`&lt;U&gt; 创建一个 `SmartPtr`&lt;T&gt;），而 u 和 v 的类型是同一个 `template` 的不同具现体，有时我们称之为泛化（generalized）copy 构造函数。

上面的泛化 copy 构造函数并未被声明为 `explicit`。那是蓄意的，因为原始指针类型之间的转换（例如从 derived `class` 指针转为 base `class` 指针）是隐式转换，无需明白写出转型动作（cast），所以让智能指针仿效这种行径也属合理。在模板化构造函数（templatized constructor）中略去 `explicit` 就是为了这个目的。

完成声明之后，这个为 `SmartPtr` 而写的“泛化 copy 构造函数”提供的东西比我们需要的更多。是的，我们希望根据一个 `SmartPtr`&lt;Bottom&gt; 创建一个 `SmartPtr`&lt;Top&gt;，却不希望根据一个 `SmartPtr`&lt;Top&gt; 创建一个 `SmartPtr`&lt;`Bottom`&gt;，因为那对 `public` 继承而言（见[条款 32](./item-32.md)）是矛盾的。我们也不希望根据一个 `SmartPtr`&lt;`double`&gt; 创建一个 `SmartPtr`&lt;`int`&gt;，因为现实中并没有“将 `int`&#42;转换为 `double`&#42;”的对应隐式转换行为。是的，我们必须从某方面对这一 member `template` 所创建的成员函数群进行抹选或筛除。

假设 `SmartPtr` 遵循 `auto_ptr` 和 `tr1`::`shared_ptr` 所提供的榜样，也提供一个 `get` 成员函数，返回智能指针对象（见[条款 15](./item-15.md)）所持有的那个原始指针的副本，那么我们可以在“构造模板”实现代码中约束转换行为，使它符合我们的期望：

```cpp
template<typename T>
class SmartPtr {
public:
  template<typename U>
  SmartPtr(const SmartPtr<U>& other)  // 以other的heldPtr
  : heldPtr(other.get()) { ... }      // 初始化this的heldPtr

  T* get() const { return heldPtr; }
  ...

private:
  T *heldPtr;                         // 这个SmartPtr持有的内置（原始）指针
};
```

我使用成员初值列（member initialization `list`）来初始化 `SmartPtr`&lt;T&gt; 之内类型为 T&#42;的成员变量，并以类型为 U&#42;的指针（由 `SmartPtr`&lt;U&gt; 持有）作为初值。这个行为只有当“存在某个隐式转换可将一个 U&#42;指针转为一个 T&#42;指针”时才能通过编译，而那正是我们想要的。最终效益是 `SmartPtr`&lt;T&gt; 现在有了一个泛化 copy 构造函数，这个构造函数只在其所获得的实参隶属适当（兼容）类型时才通过编译。

member `function` templates（成员函数模板）的效用不限于构造函数，它们常扮演的另一个角色是支持赋值操作。例如 TR1 的 `shared_ptr`（见[条款 13](./item-13.md)）支持所有“来自兼容之内置指针、`tr1`::shared&#95;ptrs、auto&#95;ptrs 和 tr1::weak&#95;ptrs（见[条款 54](./item-54.md)）”的构造行为，以及所有来自上述各物（tr1::weak&#95;ptrs 除外）的赋值操作。下面是 TR1 规范中关于 `tr1`::`shared_ptr` 的一份摘录，其中强烈倾向声明 `template` 参数时采用关键字 `class` 而不采用 `typename`（[条款 42](./item-42.md) 曾说过，两者的意义在此语境下完全相同）。

```cpp
template<class T> class shared_ptr {
public:
  template<class Y>                             // 构造，来自任何兼容的
    explicit shared_ptr(Y * p);                 // 内置指针、
  template<class Y>
    shared_ptr(shared_ptr<Y> const& r);         // 或shared_ptr、
  template<class Y>
    explicit shared_ptr(weak_ptr<Y> const& r);  // 或weak_ptr、
  template<class Y>
    explicit shared_ptr(auto_ptr<Y>& r);        // 或auto_ptr.
  template<class Y>                                 // 赋值，来自任何兼容的
    shared_ptr& operator=(shared_ptr<Y> const& r);  // shared_ptr、
  template<class Y>                                 // 或auto_ptr.
    shared_ptr& operator=(auto_ptr<Y>& r);
  ...
};
```

上述所有构造函数都是 `explicit`，惟有“泛化 copy 构造函数”除外。那意味从某个 `shared_ptr` 类型隐式转换至另一个 `shared_ptr` 类型是被允许的，但从某个内置指针或从其他智能指针类型进行隐式转换则不被认可（如果是显式转换如 cast 强制转型动作倒是可以）。另一个趣味点是传递给 `tr1`::`shared_ptr` 构造函数和 assignment 操作符的 auto&#95;ptrs 并未被声明为 `const`，与之形成对比的则是 `tr1`::shared&#95;ptrs 和 tr1::weak&#95;ptrs 都以 `const` 传递。这是因为[条款 13](./item-13.md) 说过，当你复制一个 auto&#95;ptrs，它们其实被改动了。

member `function` templates（成员函数模板）是个奇妙的东西，但它们并不改变语言基本规则。[条款 5](./item-05.md) 说过，编译器可能为我们产生四个成员函数，其中两个是 copy 构造函数和 copy assignment 操作符。现在，`tr1`::`shared_ptr` 声明了一个泛化 copy 构造函数，而显然一旦类型 T 和 Y 相同，泛化 copy 构造函数会被具现化为“正常的”copy 构造函数。那么究竞编译器会暗自为 `tr1`::`shared_ptr` 生成一个 copy 构造函数呢？或当某个 `tr1`::`shared_ptr` 对象根据另一个同型的 `tr1`::`shared_ptr` 对象展开构造行为时，编译器会将“泛化 copy 构造函数模板”具现化呢？

一如我所说，member templates 并不改变语言规则，而语言规则说，如果程序需要一个 copy 构造函数，你却没有声明它，编译器会为你暗自生成一个。在 `class` 内声明泛化 copy 构造函数（是个 member `template`）并不会阻止编译器生成它们自己的 copy 构造函数（一个 non-template），所以如果你想要控制 copy 构造的方方面面，你必须同时声明泛化 copy 构造函数和“正常的”copy 构造函数。相同规则也适用于赋值（assignment）操作。下面是 `tr1`::`shared_ptr` 的一份定义摘要，例证上述所言：

```cpp
template<class T> class shared_ptr {
public:
  shared_ptr(shared_ptr const& r);             // copy构造函数.
  template<class Y>                            // 泛化copy构造函数.
    shared_ptr(shared_ptr<Y> const& r);

  shared_ptr& operator=(shared_ptr const& r);  // copy assignment.
  template<class Y>                            // 泛化copyassignment.
    shared_ptr& operator=(shared_ptr<Y> const& r);
  ...
};
```

## 请记住

- 请使用 member `function` templates（成员函数模板）生成“可接受所有兼容类型”的函数。

- 如果你声明 member templates 用于“泛化 copy 构造”或“泛化 assignment 操作”，你还是需要声明正常的 copy 构造函数和 copy assignment 操作符。

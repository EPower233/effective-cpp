# 条款 51　编写 new 和 delete 时需固守常规

Adhere to convention when writing new and delete.

[条款 50](./item-50.md) 已解释什么时候你会想要写个自己的 `operator` `new` 和 `operator` `delete`，但并没有解释当你那么做时必须遵守什么规则。这些规则不难奉行，但其中一些并不直观，所以知道它们究竟是些什么很重要。

让我们从 `operator` `new` 开始。实现一致性 `operator` `new` 必得返回正确的值，内存不足时必得调用 `new`- handling 函数（见[条款 49](./item-49.md)），必须有对付零内存需求的准备，还需避免不慎掩盖正常形式的 `new` 一—虽然这比较偏近 `class` 的接口要求而非实现要求。正常形式的 `new` 描述于[条款 52](./item-52.md)。

`operator` `new` 的返回值十分单纯。如果它有能力供应客户申请的内存，就返回一个指针指向那块内存。如果没有那个能力，就遵循[条款 49](./item-49.md) 描述的规则，并抛出一个 `bad_alloc` 异常。

然而其实也不是非常单纯，因为 `operator` `new` 实际上不只一次尝试分配内存，并在每次失败后调用 `new`- handling 函数。这里假设 `new`- handling 函数也许能够做某些动作将某些内存释放出来。只有当指向 `new`- handling 函数的指针是 null，`operator` `new` 才会抛出异常。

奇怪的是 C++ 规定，即使客户要求 0bytes，`operator new` 也得返回一个合法指针。这种看似诡异的行为其实是为了简化语言其他部分。下面是个 non-member `operator` `new` 伪码（pseudocode）：

```cpp
void* operator new(std::size_t size) throw(std::bad_alloc)
{                                     // 你的 operator new 可能接受额外参数.
  using namespace std;
  if (size == 0) {                    // 处理 0-byte 申请.
    size = 1;                         // 将它视为 1-byte 申请.
  }
  while (true) {
    尝试分配 size bytes;
    if (分配成功)
      return (一个指针，指向分配得来的内存);

    // 分配失败；找出目前的 new-handling 函数（见下）
    new_handler globalHandler = set_new_handler(0);
    set_new_handler(globalHandler);

    if (globalHandler) (*globalHandler)();
    else throw std::bad_alloc();
  }
}
```

这里的使俩是把 0bytes 申请量视为 1byte 申请量。看起来有点黏搭搭地令人厌恶，但做法简单、合法、可行，而且毕竟客户多久才会发出一个 0bytes 申请呢？

你也可能带着怀疑的眼光斜睨这份伪码（pseudocode），因为其中将 `new`- handling 函数指针设为 null 而后又立刻恢复原样。那是因为我们很不幸地没有任何办法可以直接取得 `new`- handling 函数指针，所以必须调用 `set_new_handler` 找出它来。拙劣，但有效一一至少对单线程程序而言。若在多线程环境中你或许需要某种机锁（`lock`）以便安全处置 `new`- handling 函数背后的（global）数据结构。

[条款 49](./item-49.md) 谈到 `operator` `new` 内含一个无穷循环，而上述伪码明白表明出这个循环；"`while`（`true`）”就是那个无穷循环。退出此循环的唯一办法是：内存被成功分配或 `new`- handling 函数做了一件描述于[条款 49](./item-49.md) 的事情：让更多内存可用、安装另一个 `new`-handler、卸除 `new`-handler、抛出 `bad_alloc` 异常（或其派生物），或是承认失败而直接 `return`。现在，对于 `new`-handler 为什么必须做出其中某些事你应该很清楚了。如果不那么做，`operator` `new` 内的 `while` 循环永远不会结束。

许多人没有意识到 `operator` `new` 成员函数会被 derived classes 继承。这会导致某些有趣的复杂度。注意上述 `operator` `new` 伪码中，函数尝试分配 `size` bytes（除非 `size` 是 0）。那非常合理，因为 `size` 是函数接受的实参。然而就像[条款 50](./item-50.md) 所言，写出定制型内存管理器的一个最常见理由是为针对某特定 `class` 的对象分配行为提供最优化，却不是为了该 `class` 的任何 derived classes。也就是说，针对 `class X` 而设计的 `operator` `new`，其行为很典型地只为大小刚好为 `sizeof(X)`的对象而设计。然而一旦被继承下去，有可能 base `class` 的 `operator` `new` 被调用用以分配 derived `class` 对象：

```cpp
class Base {
public:
  static void* operator new(std::size_t size) throw(std::bad_alloc);
  ...
};

class Derived : public Base  // 假设 Derived 未声明 operator new
{
  ...
};

Derived* p = new Derived;  // 这里调用的是 Base::operator new
```

如果 `Base` `class` 专属的 `operator` `new` 并非被设计用来对付上述情况（实际上往往如此），处理此情势的最佳做法是将“内存申请量错误”的调用行为改采标准 `operator` `new`，像这样：

```cpp
void* Base::operator new(std::size_t size) throw(std::bad_alloc) {
  if (size != sizeof(Base))       // 如果大小错误，
    return ::operator new(size);  // 令标准的 operator new 起而处理。
                                  // 否则在这里处理。

  ...
}
```

“等一下！”我听到你大叫，“你忘了检验 `size` 等于 0 这种病态但是可能出现的情况！”。是的，我没检验，但请你收回你的但是。测试依然存在，只不过它和上述的“`size` 与 `sizeof`（`Base`）的检测”融合一起了。是的，C++ 在某种秘境中运行，而其中一个秘境就是它裁定所有非附属（独立式）对象必须有非零大小（见[条款 39](./item-39.md)）。因此 `sizeof`（`Base`）无论如何不能为零，所以如果 `size` 是 0，这份申请会被转交到`::operator new` 手上，后者有责任以某种合理方式对待这份申请。译注：这里所谓非附属/独立式（freestanding）对象，指的是不以“某对象之 base `class` 成分”存在的对象。此处所言的这个规定，可参考《InsidetheC++Object》byStanly Lippman,AddisonWesley,1996。

如果你打算控制 `class` 专属之“arrays 内存分配行为”，那么你需要实现 `operator` `new` 的 `array` 兄弟版：`operator` `new`&#91;&#93;。这个函数通常被称为"`array` `new`"，因为很难想出如何发音"`operator` `new`&#91;&#93;"。如果你决定写个 `operator` `new`&#91;&#93;，记住，唯一需要做的一件事就是分配一块未加工内存（raw memory），因为你无法对 `array` 之内迄今尚未存在的元素对象做任何事情。实际上你甚至无法计算这个 `array` 将含多少个元素对象。首先你不知道每个对象多大，毕竟 base `class` 的 `operator` `new`&#91;&#93;有可能经由继承被调用，将内存分配给“元素为 derived `class` 对象”的 `array` 使用，而你当然知道，derived `class` 对象通常比其 base `class` 对象大。

因此，你不能在 `Base`::`operator` `new`&#91;&#93;内假设 `array` 的每个元素对象的大小是 `sizeof`（`Base`），这也就意味你不能假设 `array` 的元素对象个数是（bytes 申请数)/`sizeof`（`Base`）。此外，传递给 `operator` `new`&#91;&#93;的 `size_t` 参数，其值有可能比“将被填以对象”的内存数量更多，因为[条款 16](./item-16.md) 说过，动态分配的 arrays 可能包含额外空间用来存放元素个数。

这就是撰写 `operator` `new` 时你需要奉行的规矩。`operator` `delete` 情况更简单，你需要记住的唯一事情就是 C++ 保证“删除 null 指针永远安全”，所以你必须兑现这项保证。下面是 non-member `operator` `delete` 的伪码（pseudocode）：

```cpp
void operator delete(void * rawMemory) throw()
{
  if (rawMemory == 0) return;     // 如果将被删除的是个 null 指针，
                                  // 那就什么都不做。
  现在，归还 rawMemory 所指的内存;
}
```

这个函数的 member 版本也很简单，只需要多加一个动作检查删除数量。万一你的 `class` 专属的 `operator` `new` 将大小有误的分配行为转交`::operator new` 执行，你也必须将大小有误的删除行为转交 `::operator delete` 执行：

```cpp
class Base {             // 一如以往，但此刻重点在 operator delete
public:
  static void* operator new(std::size_t size) throw(std::bad_alloc);
  static void operator delete(void* rawMemory, std::size_t size) throw();
  ...
};

void Base::operator delete(void* rawMemory, std::size_t size) throw()
{
  if (rawMemory == 0) return;              // 检查 null 指针。
  if (size != sizeof(Base)) {              // 如果大小错误，令标准版
    ::operator delete(rawMemory);          // operator delete 处理此一申请。
    return;
  }
  现在，归还 rawMemory 所指的内存;
  return;
}
```

有趣的是，如果即将被删除的对象派生自某个 base `class` 而后者欠缺 `virtual` 析构函数，那么 C++ 传给 `operator` `delete` 的 `size_t` 数值可能不正确。这是“让你的 base classes 拥有 `virtual` 析构函数”的一个够好的理由；[条款 7](./item-07.md) 还提过一个更好的理由。我就不岔开话题了，此刻只要你提高警觉，如果你的 base classes 遗漏 `virtual` 析构函数，`operator` `delete` 可能无法正确运作。

## 请记住

- `operator` `new` 应该内含一个无穷循环，并在其中尝试分配内存，如果它无法满足内存需求，就该调用 `new`-handler。它也应该有能力处理 0bytes 申请。Class 专属版本则还应该处理“比正确大小更大的（错误）申请”。

- `operator` `delete` 应该在收到 null 指针时不做任何事。Class 专属版本则还应该处理“比正确大小更大的（错误）申请”。

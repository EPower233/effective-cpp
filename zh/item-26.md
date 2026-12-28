# 条款 26　尽可能延后变量定义式的出现时间

Postpone variable definitions as long as possible.

只要你定义了一个变量而其类型带有一个构造函数或析构函数，那么当程序的控制流（controlflow）到达这个变量定义式时，你便得承受构造成本；当这个变量离开其作用域时，你便得承受析构成本。即使这个变量最终并未被使用，仍需耗费这些成本，所以你应该尽可能避免这种情形。

或许你会认为，你不可能定义一个不使用的变量，但话不要说得太早！考虑下面这个函数，它计算通行密码的加密版本而后返回，前提是密码够长。如果密码太短，函数会丢出一个异常，类型为 `logic_error`（定义于 C++ 标准程序库，见[条款 54](./item-54.md)）：

```cpp
// 这个函数过早定义变量“encrypted"
std::string encryptPassword(const std::string& password)
{
  using namespace std;

  string encrypted;

  if (password.length() < MinimumPasswordLength) {
     throw logic_error("Password is too short");  // 必要动作，俾能将一个加密后的密码
                                                  // 置入变量encrypted内
  }

  ...

  return encrypted;
}
```

对象 `encrypted` 在此函数中并非完全未被使用，但如果有个异常被丢出，它就真的没被使用。也就是说如果函数 `encryptPassword` 丢出异常，你仍得付出 `encrypted` 的构造成本和析构成本。所以最好延后 `encrypted` 的定义式，直到确实需要它：

```cpp
// 这个函数延后"encrypted”的定义，直到真正需要它
std::string encryptPassword(const std::string& password)
{
  using namespace std;

  if (password.length() < MinimumPasswordLength) {
    throw logic_error("Password is too short");
  }

  string encrypted;  // 必要动作，伸能将一个加密后的密码
                     // 置入变量encrypted内

  ...

  return encrypted;
}
```

但是这段代码仍然不够纤合度，因为 `encrypted` 虽获定义却无任何实参作为初值。这意味调用的是其 `default` 构造函数。许多时候你该对对象做的第一次事就是给它个值，通常是通过一个赋值动作达成。[条款 4](./item-04.md) 曾解释为什么“通过 `default` 构造函数构造出一个对象然后对它赋值”比“直接在构造时指定初值”效率差。那个分析当然也适用于此。举个例子，假设 `encryptPassword` 的艰难部分在以下函数中进行：

```cpp
void encrypt(std::string& s);  // 在其中的适当地点对s加密
```

于是 `encryptPassword` 可实现如下，虽然还不算是最好的做法：

```cpp
// 这个函数延后 "encrypted" 的定义，直到需要它为止。
// 但此函数仍然有着不该有的效率低落。
std::string encryptPassword(const std::string& password)
{
  ...                         // 检查 length，如前。
  std::string encrypted;      // default-construct encrypted
  encrypted = password;       // 赋值给 encrypted
  encrypt(encrypted);
  return encrypted;
}
```

更受欢迎的做法是以 `password` 作为 `encrypted` 的初值，跳过毫无意义的 `default` 构造过程：

```cpp
// 终于，这是定义并初始化 encrypted 的最佳做法
std::string encryptPassword(const std::string& password)
{
  ...                                // 检查长度。
  std::string encrypted(password);   // 通过 copy 构造函数
                                     // 定义并初始化。
  encrypt(encrypted);
  return encrypted;
}
```

这让我们联想起本条款所谓“尽可能延后”的真正意义。你不只应该延后变量的定义，直到非得使用该变量的前一刻为止，甚至应该尝试延后这份定义直到能够给它初值实参为止。如果这样，不仅能够避免构造（和析构）非必要对象，还可以避免无意义的 `default` 构造行为。更深一层说，以“具明显意义之初值”将变量初始化，还可以附带说明变量的目的。

“但循环怎么办？”你可能会感到疑惑。如果变量只在循环内使用，那么把它定义于循环外并在每次循环迭代时赋值给它比较好，还是该把它定义于循环内？也就是说下面左右两个一般性结构，哪一个比较好？

```cpp
// 方法 A：定义于循环外                 // 方法 B：定义于循环内
Widget w;
for (int i = 0; i < n; ++i) {           for (int i = 0; i < n; ++i) {
  w = 取决于 i 的某个值;                  Widget w(取决于 i 的某个值);
  ...                                     ...
}                                       }
```

这里我把对象的类型从 `string` 改为 `Widget`，以免造成读者对于“对象执行构造、析构、或赋值动作所需的成本”有任何特殊偏见。

在 `Widget` 函数内部，以上两种写法的成本如下：

- 做法 A：1 个构造函数+1 个析构函数+n 个赋值操作

- 做法 B：n 个构造函数+n 个析构函数

如果 classes 的一个赋值成本低于一组构造+ 析构成本，做法 A 大体而言比较高效。尤其当 n 值很大的时候。否则做法 B 或许较好。此外做法 A 造成名称 w 的作用域（覆盖整个循环）比做法 B 更大，有时那对程序的可理解性和易维护性造成冲突。因此除非（1）你知道赋值成本比“构造+ 析构”成本低，（2）你正在处理代码中效率高度敏感（performance-sensitive）的部分，否则你应该使用做法 B。

## 请记住

- 尽可能延后变量定义式的出现。这样做可增加程序的清晰度并改善程序效率。

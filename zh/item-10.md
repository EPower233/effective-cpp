# 条款 10　令 operator= 返回一个 reference to *this

Have assignment operators return a reference to &#42;this.

关于赋值，有趣的是你可以把它们写成连锁形式：

```cpp
int x, y, z;

x = y = z = 15;  // 赋值连锁形式
```

同样有趣的是，赋值采用右结合律，所以上述连锁赋值被解析为：

```cpp
x = (y = (z = 15));
```

这里 15 先被赋值给 z，然后其结果（更新后的 z）再被赋值给 y，然后其结果（更新后的 y）再被赋值给 x。

为了实现“连锁赋值”，赋值操作符必须返回一个 reference 指向操作符的左侧实参。这是你为 classes 实现赋值操作符时应该遵循的协议：

```cpp
class Widget {
public:
  Widget& operator=(const Widget& rhs)  // 返回类型是个reference，
                                        // 指向当前对象。
  {
    ...
    return *this;                       // 返回左侧对象
  }
  ...
};
```

这个协议不仅适用于以上的标准赋值形式，也适用于所有赋值相关运算，例如：

```cpp
class Widget {
public:
  ...
  Widget& operator+=(const Widget& rhs)  // 这个协议适用于
  {                                      // +=，-=，*=，等等。
    ...
    return *this;
  }

  Widget& operator=(int rhs)             // 此函数也适用，即使
                                         // 此一操作符的参数类型
                                         // 不符协定。
  {
    ...
    return *this;
  }
  ...
};
```

注意，这只是个协议，并无强制性。如果不遵循它，代码一样可通过编译。然而这份协议被所有内置类型和标准程序库提供的类型如 `string`，`vector`，`complex`,`tr1`::`shared_ptr` 或即将提供的类型（见[条款 54](./item-54.md)）共同遵守。因此除非你有一个标新立异的好理由，不然还是随众吧。

## 请记住

- 令赋值（assignment）操作符返回一个 reference to&#42;`this`。

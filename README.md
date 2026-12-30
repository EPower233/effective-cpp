# Effective C++（第 3 版）

[在线阅读](https://epower233.github.io/effective-cpp/) · [中文目录](https://epower233.github.io/effective-cpp/zh/) · [English contents](https://epower233.github.io/effective-cpp/en/) · [EPower 的计算机书架](https://github.com/EPower233/EPower-Books)

Scott Meyers 著，侯捷译。全书 55 个条款，涵盖构造与析构、资源管理、接口设计、继承和模板。阅读时可查阅[中英简繁术语对照](https://epower233.github.io/effective-cpp/zh/glossary.html)和[索引](https://epower233.github.io/effective-cpp/zh/index-terms.html)。

## 按主题选读

| 条款 | 中文 | English |
| ---: | --- | --- |
| 1 | [视 C++ 为一个语言联邦](https://epower233.github.io/effective-cpp/zh/item-01.html) | [Item 1](https://epower233.github.io/effective-cpp/en/item-01.html) |
| 8 | [析构函数与异常](https://epower233.github.io/effective-cpp/zh/item-08.html) | [Item 8](https://epower233.github.io/effective-cpp/en/item-08.html) |
| 13 | [以对象管理资源](https://epower233.github.io/effective-cpp/zh/item-13.html) | [Item 13](https://epower233.github.io/effective-cpp/en/item-13.html) |
| 25 | [不抛异常的 swap](https://epower233.github.io/effective-cpp/zh/item-25.html) | [Item 25](https://epower233.github.io/effective-cpp/en/item-25.html) |

## 版本与出处

[译序](https://epower233.github.io/effective-cpp/zh/translator.html)说明了术语处理原则。另见[中文版权与出版信息](https://epower233.github.io/effective-cpp/zh/copyright.html)、[英文版书前页](https://epower233.github.io/effective-cpp/en/front-matter.html)、[数字合集说明](https://epower233.github.io/effective-cpp/en/collection.html)和[致谢](https://epower233.github.io/effective-cpp/zh/acknowledgments.html)。

## 阅读与检索

有两种语言的章节可选“中文”“English”或“中英对照”。对照时，宽屏左右并排，窄屏上下排列，两种语言随页面一起滚动。

按 `Ctrl+K`、`⌘K` 或 `/` 搜索全书。打开 **Aa** 可调字号、行距和纸色，也可打开“单页与打印版”。用“书签与笔记”标记段落，回到首页可继续阅读。进度、书签和笔记保存在当前浏览器。

## 同系列

[More Effective C++](https://epower233.github.io/more-effective-cpp/) · [Effective STL](https://epower233.github.io/effective-stl/) · [Effective Modern C++](https://epower233.github.io/effective-modern-cpp/)

## 本地预览

在仓库根目录使用 Node.js 22，以下命令适用于 Bash。

```sh
npm ci
export PAGES_BASE_PATH=/effective-cpp/
npm run build
npm run preview
```

打开终端显示的预览地址。若从网站根路径提供内容，将 `PAGES_BASE_PATH` 设为 `/`。

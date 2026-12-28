# Effective C++ Digital Collection

<div id="fig-en-collection-collection-cover" class="book-figure">

![Book cover](/figures/effective-cpp/en/collection-cover.jpeg)

</div>

## Effective C++

## Digital Collection

## 140 Ways to Improve Your Programming

Upper Saddle River, NJ • Boston  •  Indianapolis • San Francisco New York  •  Toronto  •  Montreal • London  •  Munich  •  Paris  •  Madrid

Capetown  •  Sydney  •  Tokyo  •  Singapore  •  Mexico City

<strong>Note from the Publisher</strong>

The <em>Effective C++ Digital Collection</em> includes three bestselling C++ eBooks:

<em>• Effective  C++: 55 Specific Ways to Improve Your Programs and Designs, Third Edition • More Effective C++: 35 New Ways to Improve Your Programs and Designs • Effective STL: 50 Specific Ways to Improve Your Use of the Standard Template Library</em>

By combining these seminal works into one eBook collection, you have easy access to the pragmatic, down-to-earth advice and proven wisdom that Scott Meyers is known for. This collection is essential reading for anyone working with C++ and STL.

To simplify access, we’ve appended “A” to pages of <em>Effective C++</em>, “B” to pages of <em>More Effective C++</em>, and “C” to pages of <em>Effective STL</em>. This enabled us to produce a single, comprehensive table of contents and dedicated indexes so that you can easily link to the topics you want and navigate between the books. We hope you find this collection useful!

—The editorial and production teams at Addison-Wesley

Many of the designations used by manufacturers and sellers to distinguish their products are claimed as trademarks. Where those designations appear in this book, and the publisher was aware of a trademark claim, the designations have been printed with initial capital letters or in all capitals.

The author and publisher have taken care in the preparation of this book, but make no expressed or implied warranty of any kind and assume no responsibility for errors or omissions. No liability is assumed for incidental or consequential damages in connection with or arising out of the use of the information or programs contained herein.

The publisher offers excellent discounts on this book when ordered in quantity for bulk purchases or special sales, which may include electronic versions and/or custom covers and content particular to your business, training goals, marketing focus, and branding interests. For more information, please contact:

U.S. Corporate and Government Sales (800) 382-3419 corpsales@pearsontechgroup.com

For sales outside the United States, please contact:

International Sales international@pearson.com

Visit us on the Web: informit.com/aw

Copyright © 2012 Pearson Education, Inc.

All rights reserved. Printed in the United States of America. This publication is protected by copyright, and permission must be obtained from the publisher prior to any prohibited reproduction, storage in a retrieval system, or transmission in any form or by any means, electronic, mechanical, photocopying, recording, or likewise. To obtain permission to use material from this work, please submit a written request to Pearson Education, Inc., Permissions Department, One Lake Street, Upper Saddle River, New Jersey 07458, or you may fax your request to (201) 236-3290.

ISBN-13: 978-0-13-297919-1 ISBN-10: 0-13-297919-5

Second release, September 2012

<strong>Contents</strong>  
<strong>Effective C++</strong>  
<strong>Introduction [1A](./introduction.md)</strong>  
<strong>Chapter 1: Accustoming Yourself to C++ [11A](./item-01.md)</strong>  
Item 1: View C++ as a federation of languages. [11A](./item-01.md)  
Item 2: Prefer `const`s, `enum`s, and `inline`s to `#define`s. [13A](./item-02.md)  
Item 3: Use `const` whenever possible. [17A](./item-03.md)  
Item 4: Make sure that objects are initialized before  
they’re used. [26A](./item-04.md)  
<strong>Chapter 2: Constructors, Destructors,</strong>  
<strong>and Assignment Operators [34A](./item-05.md)</strong>  
Item 5: Know what functions C++ silently writes and calls. [34A](./item-05.md)  
Item 6: Explicitly disallow the use of compiler-generated  
functions you do not want. [37A](./item-06.md)  
Item 7: Declare destructors virtual in polymorphic base  
classes. [40A](./item-07.md)  
Item 8: Prevent exceptions from leaving destructors. [44A](./item-08.md)  
Item 9: Never call virtual functions during construction  
or destruction. [48A](./item-09.md)  
Item 10: Have assignment operators return a reference  
to `*this`. [52A](./item-10.md)  
Item 11: Handle assignment to self in `operator=`. [53A](./item-11.md)  
Item 12: Copy all parts of an object. [57A](./item-12.md)  
<strong>Chapter 3: Resource Management [61A](./item-13.md)</strong>  
Item 13: Use objects to manage resources. [61A](./item-13.md)  
Item 14: Think carefully about copying behavior in resource-  
managing classes. [66A](./item-14.md)  
Item 15: Provide access to raw resources in resource-  
managing classes. [69A](./item-15.md)  
Item 16: Use the same form in corresponding uses of `new`  
and `delete`. [73A](./item-16.md)  
Item 17: Store `new`ed objects in smart pointers in standalone  
statements. [75A](./item-17.md)  
<strong>Chapter 4: Designs and Declarations [78A](./item-18.md)</strong>  
Item 18: Make interfaces easy to use correctly and hard to  
use incorrectly. [78A](./item-18.md)  
Item 19: Treat class design as type design. [84A](./item-19.md)  
Item 20: Prefer pass-by-reference-to-`const` to pass-by-value. [86A](./item-20.md)  
Item 21: Don’t try to return a reference when you must  
return an object. [90A](./item-21.md)  
Item 22: Declare data members `private`. [94A](./item-22.md)  
Item 23: Prefer non-member non-friend functions to member  
functions. [98A](./item-23.md)  
Item 24: Declare non-member functions when type  
conversions should apply to all parameters. [102A](./item-24.md)  
Item 25: Consider support for a non-throwing `swap`. [106A](./item-25.md)  
<strong>Chapter 5: Implementations [113A](./item-26.md)</strong>  
Item 26: Postpone variable definitions as long as possible. [113A](./item-26.md)  
Item 27: Minimize casting. [116A](./item-27.md)  
Item 28: Avoid returning “handles” to object internals. [123A](./item-28.md)  
Item 29: Strive for exception-safe code. [127A](./item-29.md)  
Item 30: Understand the ins and outs of inlining. [134A](./item-30.md)  
Item 31: Minimize compilation dependencies between files. [140A](./item-31.md)  
<strong>Chapter 6: Inheritance and</strong>  
<strong>Object-Oriented Design [149A](./chapter-06.md)</strong>  
Item 32: Make sure public inheritance models “is-a.” [150A](./item-32.md)  
Item 33: Avoid hiding inherited names. [156A](./item-33.md)  
Item 34: Differentiate between inheritance of interface and  
inheritance of implementation. [161A](./item-34.md)  
Item 35: Consider alternatives to virtual functions. [169A](./item-35.md)  
Item 36: Never redefine an inherited non-virtual function. [178A](./item-36.md)  
Item 37: Never redefine a function’s inherited default  
parameter value. [180A](./item-37.md)  
Item 38: Model “has-a” or “is-implemented-in-terms-of”  
through composition. [184A](./item-38.md)  
Item 39: Use private inheritance judiciously. [187A](./item-39.md)  
Item 40: Use multiple inheritance judiciously. [192A](./item-40.md)  
<strong>Chapter 7: Templates and Generic Programming [199A](./item-41.md)</strong>  
Item 41: Understand implicit interfaces and compile-time  
polymorphism. [199A](./item-41.md)  
Item 42: Understand the two meanings of `typename`. [203A](./item-42.md)  
Item 43: Know how to access names in templatized base  
classes. [207A](./item-43.md)  
Item 44: Factor parameter-independent code out of  
templates. [212A](./item-44.md)  
Item 45: Use member function templates to accept “all  
compatible types.” [218A](./item-45.md)  
Item 46: Define non-member functions inside templates  
when type conversions are desired. [222A](./item-46.md)  
Item 47: Use traits classes for information about types. [226A](./item-47.md)  
Item 48: Be aware of template metaprogramming. [233A](./item-48.md)  
<strong>Chapter 8: Customizing</strong> `new` <strong>and</strong> `delete` <strong>[239A](./chapter-08.md)</strong>  
Item 49: Understand the behavior of the new-handler. [240A](./item-49.md)  
Item 50: Understand when it makes sense to replace `new`  
and `delete`. [247A](./item-50.md)  
Item 51: Adhere to convention when writing `new` and `delete`. [252A](./item-51.md)  
Item 52: Write placement `delete` if you write placement `new`. [256A](./item-52.md)  
<strong>Chapter 9: Miscellany [262A](./item-53.md)</strong>  
Item 53: Pay attention to compiler warnings. [262A](./item-53.md)  
Item 54: Familiarize yourself with the standard library,  
including TR1. [263A](./item-54.md)  
Item 55: Familiarize yourself with Boost. [269A](./item-55.md)  
<strong>Appendix A: Beyond Effective C++ [273A](./appendix-a.md)</strong>  
<strong>Appendix B: Item Mappings Between Second</strong>  
<strong>and Third Editions [277A](./appendix-b.md)</strong>  
<strong>Index [280A](./book-index.md)</strong>  
<strong>More Effective C++</strong>  
<strong>Introduction 1B</strong>  
<strong>Basics 9B</strong>  
Item 1: Distinguish between pointers and references. 9B  
Item 2: Prefer C++-style casts. 12B  
Item 3: Never treat arrays polymorphically. 16B  
Item 4: Avoid gratuitous default constructors. 19B  
<strong>Operators 24B</strong>  
Item 5: Be wary of user-defined conversion functions. 24B  
Item 6: Distinguish between prefix and postfix forms of  
increment and decrement operators. 31B  
Item 7: Never overload `&&`, `||`, or `,`. 35B  
Item 8: Understand the different meanings of `new` and `delete`. 38B  
<strong>Exceptions 44B</strong>  
Item 9: Use destructors to prevent resource leaks. 45B  
Item 10: Prevent resource leaks in constructors. 50B  
Item 11: Prevent exceptions from leaving destructors. 58B  
Item 12: Understand how throwing an exception differs from  
passing a parameter or calling a virtual function. 61B  
Item 13: Catch exceptions by reference. 68B  
Item 14: Use exception specifications judiciously. 72B  
Item 15: Understand the costs of exception handling. 78B  
<strong>Efficiency 81B</strong>  
Item 16: Remember the 80-20 rule. 82B  
Item 17: Consider using lazy evaluation. 85B  
Item 18: Amortize the cost of expected computations. 93B  
Item 19: Understand the origin of temporary objects. 98B  
Item 20: Facilitate the return value optimization. 101B  
Item 21: Overload to avoid implicit type conversions. 105B  
Item 22: Consider using <em>op=</em> instead of stand-alone <em>op</em>. 107B  
Item 23: Consider alternative libraries. 110B  
Item 24: Understand the costs of virtual functions, multiple  
inheritance, virtual base classes, and RTTI. 113B  
<strong>Techniques 123B</strong>  
Item 25: Virtualizing constructors and non-member functions. 123B  
Item 26: Limiting the number of objects of a class. 130B  
Item 27: Requiring or prohibiting heap-based objects. 145B  
Item 28: Smart pointers. 159B  
Item 29: Reference counting. 183B  
Item 30: Proxy classes. 213B  
Item 31: Making functions virtual with respect to more  
than one object. 228B  
<strong>Miscellany 252B</strong>  
Item 32: Program in the future tense. 252B  
Item 33: Make non-leaf classes abstract. 258B  
Item 34: Understand how to combine C++ and C in the  
same program. 270B  
Item 35: Familiarize yourself with the language standard. 277B  
<strong>Recommended Reading 285B</strong>  
<strong>An</strong> `auto_ptr` <strong>Implementation 291B</strong>  
<strong>General Index 295B</strong>  
<strong>Index of Example Classes, Functions,</strong>  
<strong>and Templates 313B</strong>  
<strong>Effective STL</strong>  
<strong>Introduction 1C</strong>  
<strong>Chapter 1: Containers 11C</strong>  
Item 1: Choose your containers with care. 11C  
Item 2: Beware the illusion of container-independent code. 15C  
Item 3: Make copying cheap and correct for objects in  
containers. 20C  
Item 4: Call `empty` instead of checking `size()` against zero. 23C  
Item 5: Prefer range member functions to their single-element  
counterparts. 24C  
Item 6: Be alert for C++’s most vexing parse. 33C  
Item 7: When using containers of `new`ed pointers, remember to  
`delete` the pointers before the container is destroyed. 36C  
Item 8: Never create containers of `auto_ptr`s. 40C  
Item 9: Choose carefully among erasing options. 43C  
Item 10: Be aware of allocator conventions and restrictions. 48C  
Item 11: Understand the legitimate uses of custom allocators. 54C  
Item 12: Have realistic expectations about the thread safety  
of STL containers. 58C  
<strong>Chapter 2:</strong> `vector` <strong>and</strong> `string` <strong>63C</strong>  
Item 13: Prefer `vector` and `string` to dynamically allocated arrays. 63C  
Item 14: Use `reserve` to avoid unnecessary reallocations. 66C  
Item 15: Be aware of variations in `string` implementations. 68C  
Item 16: Know how to pass `vector` and `string` data to legacy APIs. 74C  
Item 17: Use “the `swap` trick” to trim excess capacity. 77C  
Item 18: Avoid using `vector<bool>`. 79C  
<strong>Chapter 3: Associative Containers 83C</strong>  
Item 19: Understand the difference between equality and  
equivalence. 83C  
Item 20: Specify comparison types for associative containers  
of pointers. 88C  
Item 21: Always have comparison functions return `false` for  
equal values. 92C  
Item 22: Avoid in-place key modification in `set` and `multiset`. 95C  
Item 23: Consider replacing associative containers with  
sorted `vector`s. 100C  
Item 24: Choose carefully between `map::operator[]` and  
`map::insert` when efficiency is important. 106C  
Item 25: Familiarize yourself with the nonstandard hashed  
containers. 111C  
<strong>Chapter 4: Iterators 116C</strong>  
Item 26: Prefer `iterator` to `const_iterator`, `reverse_iterator`, and  
`const_reverse_iterator`. 116C  
Item 27: Use `distance` and `advance` to convert a container’s  
`const_iterator`s to `iterator`s. 120C  
Item 28: Understand how to use a `reverse_iterator`’s base  
`iterator`. 123C  
Item 29: Consider `istreambuf_iterator`s for character-by-  
character input. 126C  
<strong>Chapter 5: Algorithms 128C</strong>  
Item 30: Make sure destination ranges are big enough. 129C  
Item 31: Know your sorting options. 133C  
Item 32: Follow `remove`-like algorithms by `erase` if you really  
want to remove something. 139C  
Item 33: Be wary of `remove`-like algorithms on containers of  
pointers. 143C  
Item 34: Note which algorithms expect sorted ranges. 146C  
Item 35: Implement simple case-insensitive string  
comparisons via `mismatch` or `lexicographical_compare`. 150C  
Item 36: Understand the proper implementation of `copy_if`. 154C  
Item 37: Use `accumulate` or `for_each` to summarize ranges. 156C  
<strong>Chapter 6: Functors, Functor Classes,</strong>  
<strong>Functions, etc. 162C</strong>  
Item 38: Design functor classes for pass-by-value. 162C  
Item 39: Make predicates pure functions. 166C  
Item 40: Make functor classes adaptable. 169C  
Item 41: Understand the reasons for `ptr_fun`, `mem_fun`,  
and `mem_fun_ref`. 173C  
Item 42: Make sure `less<T>` means `operator<`. 177C  
<strong>Chapter 7: Programming with the STL 181C</strong>  
Item 43: Prefer algorithm calls to hand-written loops. 181C  
Item 44: Prefer member functions to algorithms with the  
same names. 190C  
Item 45: Distinguish among `count`, `find`, `binary_search`,  
`lower_bound`, `upper_bound`, and `equal_range`. 192C  
Item 46: Consider function objects instead of functions as  
algorithm parameters. 201C  
Item 47: Avoid producing write-only code. 206C  
Item 48: Always `#include` the proper headers. 209C  
Item 49: Learn to decipher STL-related compiler diagnostics. 210C  
Item 50: Familiarize yourself with STL-related web sites. 217C  
<strong>Bibliography 225C</strong>  
<strong>Appendix A: Locales and Case-Insensitive</strong>  
<strong>String Comparisons 229C</strong>  
<strong>Appendix B: Remarks on Microsoft’s</strong>  
<strong>STL Platforms 239C</strong>  
<strong>Index 245C</strong>

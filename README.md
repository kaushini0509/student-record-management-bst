# Student Record Management System Using Binary Search Tree (BST)

Implements a real, dynamic **Binary Search Tree (BST)** for managing student records keyed by unique positive integer **USN**. Available as both a **C program (`c-program/`)** and an **interactive React + Tailwind CSS web prototype**.

## Key Principles

- Starts with a completely **empty BST** (`root = NULL`) — no hardcoded or preloaded student records.
- Dynamically allocates `StudentNode` objects (`usn`, `name`, `cgpa`, `left`, `right`) whenever a student is inserted.
- Every search, deletion, range query, traversal, statistic, and visualization executes directly on the live BST structure.

## Features

- **Dashboard Statistics:** Total Students, Current BST Height, Root USN, Total Nodes, Leaf Nodes, and Most Recent Search Comparisons.
- **Insert Student:** Strict validation for positive whole-integer USNs, student names, and CGPAs (`0.00` – `10.00`), duplicate rejection, and traversal path tracking.
- **Search Student:** Real BST traversal displaying USN, Name, CGPA, comparison count, and traversal path.
- **Delete Student:** Implements all three BST deletion cases (including root deletion):
  1. Leaf Node
  2. Node with One Child
  3. Node with Two Children (inorder successor record copy & removal)
- **Display All Students:** Ascending USN table produced strictly via recursive **Inorder Traversal** (`Left → Root → Right`).
- **Optimized Range Search:** Pruned BST traversal for `[Lower USN, Upper USN]` reporting matched records, visited nodes, and pruned subtrees.
- **Tree Traversals:** **Inorder**, **Preorder**, and **Postorder**.
- **Freeze 1 Node:** Lock any single node so no further insertions can attach to or pass through that node (or its subtree), protect frozen nodes (and frozen Case 3 inorder successors) from deletion, enforce a strict limit of 1 frozen node at a time, and support unfreezing anytime.
- **Dynamic Tree Visualization:** ASCII tree diagram in the C program; interactive zoomable/pannable SVG tree in the web app.

## Run the C Program

```bash
cd c-program
make
./student_bst
```

To build with AddressSanitizer and UndefinedBehaviorSanitizer:

```bash
make sanitize
./student_bst_san
```

## Run the Web Prototype (React + Vite)

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

# Student Record Management System Using Binary Search Tree (BST)

An interactive, dynamic university management dashboard built with **React**, **Tailwind CSS v4**, and **SVG** that implements a real **Binary Search Tree (BST)** for managing student records.

## Key Principles

- Starts with a completely **empty BST** (`root = null`) — no hardcoded or preloaded student records.
- Dynamically allocates `StudentNode` objects (`usn`, `name`, `cgpa`, `left`, `right`) whenever a student is inserted.
- Every search, deletion, range query, traversal, statistic, and visualization executes directly on the live BST structure.

## Features

- **Dashboard Statistics:** Total Students, Current BST Height, Root USN, Total Nodes, and Most Recent Search Comparisons.
- **Insert Student:** Strict validation for positive whole-integer USNs, student names, and CGPAs (`0.00` – `10.00`), duplicate rejection, traversal path tracking, and animated SVG insertion.
- **Search Student:** Real BST traversal displaying USN, Name, CGPA, comparison count, traversal path, and live node/edge highlighting.
- **Delete Student:** Implements all three BST deletion cases (including root deletion):
  1. Leaf Node
  2. Node with One Child
  3. Node with Two Children (inorder successor record copy & removal)
- **Display All Students:** Ascending USN table produced strictly via recursive **Inorder Traversal** (`Left → Root → Right`) with Search and Delete actions.
- **Optimized Range Search:** Pruned BST traversal for `[Lower USN, Upper USN]` reporting matched records, visited nodes, and pruned subtrees.
- **Tree Traversals:** **Inorder**, **Preorder**, and **Postorder** with interactive chips and animated step-by-step playback on the live SVG tree.
- **Interactive BST Visualization:** Inorder X-coordinate SVG layout ensuring smaller USNs are always left and larger USNs are always right, with hover tooltips, click-to-inspect node details, zoom/fit controls, scrollbars, and drag-to-pan.

## Tech Stack

- React 19 + Vite 6
- Tailwind CSS v4
- Lucide React icons
- Custom SVG BST visualization engine

## Run Locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

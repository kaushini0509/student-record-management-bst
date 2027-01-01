/**
 * StudentNode: Dynamically allocated node inside the Binary Search Tree.
 */
export class StudentNode {
  constructor(usn, name, cgpa, nodeId) {
    this.usn = usn; // Unique positive integer
    this.name = name; // Student name string
    this.cgpa = cgpa; // Floating-point number between 0 and 10
    this.left = null; // Left child (USN < this.usn)
    this.right = null; // Right child (USN > this.usn)
    this.isFrozen = false; // When true, no further insertions are allowed into this node/subtree
    this.nodeId = nodeId; // Stable runtime identifier for React rendering/animation
  }
}

/**
 * Create an immutable plain snapshot of a StudentNode for UI rendering
 * without exposing internal mutable left/right pointers to React state.
 */
function snapshotNode(node, extra = {}) {
  if (!node) return null;
  return {
    nodeId: node.nodeId,
    usn: node.usn,
    name: node.name,
    cgpa: node.cgpa,
    isFrozen: Boolean(node.isFrozen),
    leftUsn: node.left ? node.left.usn : null,
    rightUsn: node.right ? node.right.usn : null,
    ...extra
  };
}

/**
 * StudentBST: Actual Binary Search Tree implementation keyed by unique positive integer USN.
 * Starts completely empty (root = null).
 */
export class StudentBST {
  constructor() {
    this.root = null;
    this._nextNodeId = 1;
    this._frozenUsn = null; // At most 1 node can be frozen at a time
  }

  /**
   * Internal lookup returning the live StudentNode reference (or null).
   */
  _findNode(usn) {
    let current = this.root;
    while (current !== null) {
      if (usn === current.usn) return current;
      current = usn < current.usn ? current.left : current.right;
    }
    return null;
  }

  /**
   * Freeze a single node so no further insertions are allowed into it or its subtree.
   * Enforces a maximum of 1 frozen node at a time.
   */
  freezeNode(usn) {
    if (this.root === null) {
      return {
        success: false,
        reason: 'empty',
        message: 'The Binary Search Tree is empty. Nothing to freeze.'
      };
    }

    const target = this._findNode(usn);
    if (!target) {
      return {
        success: false,
        reason: 'not_found',
        message: `Student with USN ${usn} not found. Cannot freeze.`
      };
    }

    if (target.isFrozen) {
      return {
        success: false,
        reason: 'already_this',
        frozenUsn: target.usn,
        message: `Node USN ${target.usn} (${target.name}) is already frozen.`
      };
    }

    if (this._frozenUsn !== null) {
      const existing = this._findNode(this._frozenUsn);
      const existingLabel = existing ? `USN ${existing.usn} (${existing.name})` : `USN ${this._frozenUsn}`;
      return {
        success: false,
        reason: 'limit_reached',
        frozenUsn: this._frozenUsn,
        message: `Only 1 node can be frozen at a time. Unfreeze ${existingLabel} first.`
      };
    }

    target.isFrozen = true;
    this._frozenUsn = target.usn;

    return {
      success: true,
      node: snapshotNode(target, { isRoot: target === this.root }),
      message: `Node USN ${target.usn} (${target.name}) is now frozen. Further insertions to this node or its subtree are blocked.`
    };
  }

  /**
   * Unfreeze the currently frozen node (or the specified USN if it matches).
   */
  unfreezeNode(usn = this._frozenUsn) {
    if (this._frozenUsn === null) {
      return {
        success: false,
        reason: 'none_frozen',
        message: 'No node is currently frozen.'
      };
    }

    if (usn !== this._frozenUsn) {
      return {
        success: false,
        reason: 'mismatch',
        frozenUsn: this._frozenUsn,
        message: `USN ${usn} is not frozen. Currently frozen node is USN ${this._frozenUsn}.`
      };
    }

    const target = this._findNode(this._frozenUsn);
    if (target) {
      target.isFrozen = false;
    }
    this._frozenUsn = null;

    return {
      success: true,
      node: target ? snapshotNode(target, { isRoot: target === this.root }) : null,
      message: target
        ? `Node USN ${target.usn} (${target.name}) has been unfrozen. Insertions are allowed again.`
        : `Unfroze USN ${usn}. Insertions are allowed again.`
    };
  }

  /**
   * Dynamically allocate and insert a new StudentNode into the BST.
   * Rejects duplicate USNs and blocks insertions that encounter the frozen node.
   */
  insert(usn, name, cgpa) {
    if (this.root === null) {
      const newNode = new StudentNode(usn, name, cgpa, this._nextNodeId++);
      this.root = newNode;
      return {
        success: true,
        isRoot: true,
        placement: 'root',
        parentUsn: null,
        comparisons: 0,
        path: [usn],
        node: snapshotNode(newNode),
        message: `Inserted ${name} (USN ${usn}) as the Root Node.`
      };
    }

    let current = this.root;
    let comparisons = 0;
    const path = [];

    while (current !== null) {
      comparisons += 1;
      path.push(current.usn);

      if (usn === current.usn) {
        return {
          success: false,
          reason: 'duplicate',
          comparisons,
          path,
          existingNode: snapshotNode(current),
          message: `Duplicate USN ${usn} rejected. Record already exists for "${current.name}".`
        };
      }

      if (current.isFrozen) {
        return {
          success: false,
          reason: 'frozen',
          frozenUsn: current.usn,
          frozenName: current.name,
          comparisons,
          path,
          message: `Insertion blocked: Node USN ${current.usn} (${current.name}) is frozen. Further insertion to this node or its subtree is not allowed.`
        };
      }

      if (usn < current.usn) {
        if (current.left === null) {
          const newNode = new StudentNode(usn, name, cgpa, this._nextNodeId++);
          current.left = newNode;
          path.push(usn);
          return {
            success: true,
            isRoot: false,
            placement: 'left',
            parentUsn: current.usn,
            comparisons,
            path,
            node: snapshotNode(newNode),
            message: `Inserted ${name} (USN ${usn}) as left child of USN ${current.usn}.`
          };
        }
        current = current.left;
      } else {
        if (current.right === null) {
          const newNode = new StudentNode(usn, name, cgpa, this._nextNodeId++);
          current.right = newNode;
          path.push(usn);
          return {
            success: true,
            isRoot: false,
            placement: 'right',
            parentUsn: current.usn,
            comparisons,
            path,
            node: snapshotNode(newNode),
            message: `Inserted ${name} (USN ${usn}) as right child of USN ${current.usn}.`
          };
        }
        current = current.right;
      }
    }

    // Unreachable in a well-formed BST
    return { success: false, message: 'Insertion failed unexpectedly.' };
  }

  /**
   * Search for a student by USN using actual BST traversal.
   * Counts every key comparison performed.
   */
  search(usn) {
    let current = this.root;
    let comparisons = 0;
    const path = [];

    while (current !== null) {
      comparisons += 1;
      path.push(current.usn);

      if (usn === current.usn) {
        return {
          found: true,
          node: snapshotNode(current, {
            isRoot: current === this.root,
            depth: path.length - 1
          }),
          comparisons,
          path
        };
      }

      if (usn < current.usn) {
        current = current.left;
      } else {
        current = current.right;
      }
    }

    return {
      found: false,
      node: null,
      comparisons,
      path
    };
  }

  /**
   * Find the minimum node (inorder successor) starting at the given subtree root.
   */
  _findMinWithParent(startNode, startParent) {
    let current = startNode;
    let parent = startParent;
    while (current.left !== null) {
      parent = current;
      current = current.left;
    }
    return { node: current, parent };
  }

  /**
   * Delete a student node by USN implementing all three BST deletion cases:
   *  Case 1: Leaf Node — remove directly.
   *  Case 2: One Child — replace node with its only child.
   *  Case 3: Two Children — copy inorder successor's full record, then delete successor.
   */
  delete(usn) {
    let current = this.root;
    let parent = null;
    let comparisons = 0;
    const path = [];

    while (current !== null && current.usn !== usn) {
      comparisons += 1;
      path.push(current.usn);
      parent = current;
      if (usn < current.usn) {
        current = current.left;
      } else {
        current = current.right;
      }
    }

    if (current === null) {
      return {
        deleted: false,
        comparisons,
        path,
        message: 'Student not found. Nothing deleted.'
      };
    }

    comparisons += 1;
    path.push(current.usn);

    if (current.isFrozen) {
      return {
        deleted: false,
        reason: 'frozen',
        frozenUsn: current.usn,
        comparisons,
        path,
        message: `Cannot delete frozen node USN ${current.usn} (${current.name}). Unfreeze it first.`
      };
    }

    const wasRoot = current === this.root;
    const deletedRecord = snapshotNode(current);

    // Case 1: Leaf Node (no children)
    if (current.left === null && current.right === null) {
      if (wasRoot) {
        this.root = null;
      } else if (parent.left === current) {
        parent.left = null;
      } else {
        parent.right = null;
      }

      return {
        deleted: true,
        caseNumber: 1,
        caseLabel: 'Case 1: Leaf Node Deletion',
        wasRoot,
        deletedRecord,
        replacementUsn: null,
        successorUsn: null,
        comparisons,
        path,
        message: wasRoot
          ? `Deleted root leaf node USN ${deletedRecord.usn} (${deletedRecord.name}). Tree is now empty.`
          : `Case 1 (Leaf Node): Deleted USN ${deletedRecord.usn} (${deletedRecord.name}) directly.`
      };
    }

    // Case 2: Node with One Child
    if (current.left === null || current.right === null) {
      const onlyChild = current.left !== null ? current.left : current.right;
      const childSide = current.left !== null ? 'left' : 'right';

      if (wasRoot) {
        this.root = onlyChild;
      } else if (parent.left === current) {
        parent.left = onlyChild;
      } else {
        parent.right = onlyChild;
      }

      return {
        deleted: true,
        caseNumber: 2,
        caseLabel: 'Case 2: Node with One Child',
        wasRoot,
        childSide,
        deletedRecord,
        replacementUsn: onlyChild.usn,
        replacementName: onlyChild.name,
        successorUsn: null,
        comparisons,
        path,
        message: wasRoot
          ? `Case 2 (One Child — Root): Deleted USN ${deletedRecord.usn} and promoted its ${childSide} child USN ${onlyChild.usn} (${onlyChild.name}) as the new root.`
          : `Case 2 (One Child): Deleted USN ${deletedRecord.usn} (${deletedRecord.name}) and replaced it with its ${childSide} child USN ${onlyChild.usn} (${onlyChild.name}).`
      };
    }

    // Case 3: Node with Two Children
    // Find inorder successor (minimum node in right subtree)
    const { node: successor, parent: successorParent } = this._findMinWithParent(
      current.right,
      current
    );

    if (successor.isFrozen) {
      return {
        deleted: false,
        reason: 'frozen_successor',
        frozenUsn: successor.usn,
        comparisons,
        path,
        message: `Cannot delete USN ${current.usn} because its inorder successor USN ${successor.usn} (${successor.name}) is frozen. Unfreeze USN ${successor.usn} first.`
      };
    }

    const successorRecord = snapshotNode(successor);

    // Copy the successor's complete student record into the node being deleted
    current.usn = successor.usn;
    current.name = successor.name;
    current.cgpa = successor.cgpa;

    // Delete the inorder successor node (it has at most one child: successor.right)
    if (successorParent.left === successor) {
      successorParent.left = successor.right;
    } else {
      successorParent.right = successor.right;
    }

    return {
      deleted: true,
      caseNumber: 3,
      caseLabel: 'Case 3: Node with Two Children (Inorder Successor)',
      wasRoot,
      deletedRecord,
      replacementUsn: successorRecord.usn,
      replacementName: successorRecord.name,
      successorUsn: successorRecord.usn,
      successorName: successorRecord.name,
      successorCgpa: successorRecord.cgpa,
      comparisons,
      path,
      message: wasRoot
        ? `Case 3 (Two Children — Root): Replaced root USN ${deletedRecord.usn} with its inorder successor USN ${successorRecord.usn} (${successorRecord.name}) and deleted the successor node.`
        : `Case 3 (Two Children): Replaced USN ${deletedRecord.usn} (${deletedRecord.name}) with its inorder successor USN ${successorRecord.usn} (${successorRecord.name}) and deleted the successor node.`
    };
  }

  /**
   * Inorder traversal: Left -> Root -> Right
   * Naturally yields student records in ascending USN order without any separate sort.
   */
  inorderTraversal() {
    const result = [];
    const traverse = (node, depth) => {
      if (node === null) return;
      traverse(node.left, depth + 1);
      result.push(snapshotNode(node, { isRoot: node === this.root, depth }));
      traverse(node.right, depth + 1);
    };
    traverse(this.root, 0);
    return result;
  }

  /**
   * Preorder traversal: Root -> Left -> Right
   */
  preorderTraversal() {
    const result = [];
    const traverse = (node, depth) => {
      if (node === null) return;
      result.push(snapshotNode(node, { isRoot: node === this.root, depth }));
      traverse(node.left, depth + 1);
      traverse(node.right, depth + 1);
    };
    traverse(this.root, 0);
    return result;
  }

  /**
   * Postorder traversal: Left -> Right -> Root
   */
  postorderTraversal() {
    const result = [];
    const traverse = (node, depth) => {
      if (node === null) return;
      traverse(node.left, depth + 1);
      traverse(node.right, depth + 1);
      result.push(snapshotNode(node, { isRoot: node === this.root, depth }));
    };
    traverse(this.root, 0);
    return result;
  }

  /**
   * Optimized BST Range Search: [lower, upper] inclusive.
   * Explores left subtree only if lower < node.usn,
   * records node if lower <= node.usn <= upper,
   * explores right subtree only if upper > node.usn.
   * Naturally produces matching records in ascending USN order.
   */
  rangeSearch(lower, upper) {
    const matches = [];
    const visitedUsns = [];
    let prunedSubtrees = 0;

    const searchRange = (node) => {
      if (node === null) return;
      visitedUsns.push(node.usn);

      if (lower < node.usn) {
        searchRange(node.left);
      } else if (node.left !== null) {
        prunedSubtrees += 1;
      }

      if (node.usn >= lower && node.usn <= upper) {
        matches.push(snapshotNode(node, { isRoot: node === this.root }));
      }

      if (upper > node.usn) {
        searchRange(node.right);
      } else if (node.right !== null) {
        prunedSubtrees += 1;
      }
    };

    searchRange(this.root);

    return {
      lower,
      upper,
      matches,
      visitedUsns,
      visitedCount: visitedUsns.length,
      prunedSubtrees
    };
  }

  /**
   * Compute BST height recursively (empty tree = 0, single root node = 1).
   */
  getHeight(node = this.root) {
    if (node === null) return 0;
    const leftHeight = this.getHeight(node.left);
    const rightHeight = this.getHeight(node.right);
    return 1 + Math.max(leftHeight, rightHeight);
  }

  /**
   * Compute total number of nodes recursively.
   */
  getNodeCount(node = this.root) {
    if (node === null) return 0;
    return 1 + this.getNodeCount(node.left) + this.getNodeCount(node.right);
  }

  /**
   * Get leaf node count recursively.
   */
  getLeafCount(node = this.root) {
    if (node === null) return 0;
    if (node.left === null && node.right === null) return 1;
    return this.getLeafCount(node.left) + this.getLeafCount(node.right);
  }

  /**
   * Reset the BST back to an empty state.
   */
  clear() {
    this.root = null;
    this._frozenUsn = null;
  }

  /**
   * Check whether the BST is empty.
   */
  isEmpty() {
    return this.root === null;
  }

  /**
   * Compute dashboard statistics directly from the actual BST.
   */
  getStats() {
    const totalNodes = this.getNodeCount();
    const frozenNode = this._frozenUsn !== null ? this._findNode(this._frozenUsn) : null;
    return {
      totalStudents: totalNodes,
      totalNodes,
      height: this.getHeight(),
      leafCount: this.getLeafCount(),
      rootUsn: this.root ? this.root.usn : null,
      rootName: this.root ? this.root.name : null,
      frozenUsn: frozenNode ? frozenNode.usn : null,
      frozenName: frozenNode ? frozenNode.name : null
    };
  }

  /**
   * Generate dynamic SVG layout coordinates strictly from the actual BST.
   * Uses inorder x-coordinate assignment, which mathematically guarantees:
   *  - Every node in the left subtree has strictly smaller X than its parent.
   *  - Every node in the right subtree has strictly larger X than its parent.
   *  - Zero horizontal collisions even for unbalanced/skewed trees.
   */
  computeLayout({
    horizontalGap = 92,
    verticalGap = 112,
    paddingX = 76,
    paddingY = 66
  } = {}) {
    if (this.root === null) {
      return { nodes: [], edges: [], width: 0, height: 0, maxDepth: 0 };
    }

    let orderIndex = 0;
    let maxDepth = 0;
    const nodes = [];
    const edges = [];

    const assignCoords = (node, depth, parentCoord = null, side = null) => {
      if (node === null) return null;

      if (depth > maxDepth) maxDepth = depth;

      const leftCoord = assignCoords(node.left, depth + 1, null, 'L');

      const x = paddingX + orderIndex * horizontalGap;
      const y = paddingY + depth * verticalGap;
      orderIndex += 1;

      const isRoot = node === this.root;
      const role = isRoot
        ? 'Root'
        : node.left === null && node.right === null
        ? 'Leaf'
        : 'Internal';

      const nodeLayout = {
        nodeId: node.nodeId,
        usn: node.usn,
        name: node.name,
        cgpa: node.cgpa,
        isFrozen: Boolean(node.isFrozen),
        leftUsn: node.left ? node.left.usn : null,
        rightUsn: node.right ? node.right.usn : null,
        x,
        y,
        depth,
        isRoot,
        role,
        side,
        parentUsn: null
      };

      nodes.push(nodeLayout);

      const rightCoord = assignCoords(node.right, depth + 1, nodeLayout, 'R');

      if (leftCoord) {
        leftCoord.parentUsn = node.usn;
        edges.push({
          id: `${node.usn}-L-${leftCoord.usn}`,
          fromUsn: node.usn,
          toUsn: leftCoord.usn,
          side: 'L',
          x1: x,
          y1: y,
          x2: leftCoord.x,
          y2: leftCoord.y
        });
      }

      if (rightCoord) {
        rightCoord.parentUsn = node.usn;
        edges.push({
          id: `${node.usn}-R-${rightCoord.usn}`,
          fromUsn: node.usn,
          toUsn: rightCoord.usn,
          side: 'R',
          x1: x,
          y1: y,
          x2: rightCoord.x,
          y2: rightCoord.y
        });
      }

      return nodeLayout;
    };

    assignCoords(this.root, 0);

    const width = Math.max(480, (orderIndex - 1) * horizontalGap + paddingX * 2);
    const height = Math.max(300, maxDepth * verticalGap + paddingY * 2 + 12);

    return {
      nodes,
      edges,
      width,
      height,
      maxDepth
    };
  }
}

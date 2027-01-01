#include <ctype.h>
#include <errno.h>
#include <limits.h>
#include <math.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_NAME_LEN 81
#define INPUT_BUF_SIZE 256
#define MAX_PATH_LEN 1024
#define MAX_PREFIX_LEN 1024

/*
 * StudentNode: Dynamically allocated node inside the Binary Search Tree.
 * Keyed by unique positive integer USN.
 *   Left Child USN  < Parent USN
 *   Right Child USN > Parent USN
 */
typedef struct StudentNode {
    int usn;
    char name[MAX_NAME_LEN];
    double cgpa;
    bool isFrozen; /* When true, no further insertions are allowed into this node/subtree */
    struct StudentNode *left;
    struct StudentNode *right;
} StudentNode;

/* Tracks runtime statistics for search and freeze state */
typedef struct SearchStats {
    bool hasSearched;
    int lastComparisons;
    int frozenUsn; /* 0 means no node is currently frozen (max 1 frozen node) */
} SearchStats;

/* ======================= Utility & Input Helpers ======================= */

static void trimWhitespace(char *str) {
    size_t len = strlen(str);
    while (len > 0 && isspace((unsigned char)str[len - 1])) {
        str[--len] = '\0';
    }
    size_t start = 0;
    while (str[start] != '\0' && isspace((unsigned char)str[start])) {
        start++;
    }
    if (start > 0) {
        memmove(str, str + start, len - start + 1);
    }
}

/* Reads a single line safely from stdin. Returns false on EOF. */
static bool readLine(const char *prompt, char *buf, size_t size) {
    if (prompt != NULL) {
        printf("%s", prompt);
        fflush(stdout);
    }
    if (fgets(buf, (int)size, stdin) == NULL) {
        return false;
    }
    size_t len = strlen(buf);
    if (len > 0 && buf[len - 1] == '\n') {
        buf[len - 1] = '\0';
    } else {
        /* Discard remaining characters on an overlong line */
        int ch;
        while ((ch = getchar()) != '\n' && ch != EOF) {
        }
    }
    trimWhitespace(buf);
    return true;
}

static bool parsePositiveInt(const char *str, int *out) {
    if (str[0] == '\0') {
        return false;
    }
    for (size_t i = 0; str[i] != '\0'; i++) {
        if (!isdigit((unsigned char)str[i])) {
            return false;
        }
    }
    errno = 0;
    char *endptr = NULL;
    long val = strtol(str, &endptr, 10);
    if (errno == ERANGE || endptr == str || *endptr != '\0' || val <= 0 || val > INT_MAX) {
        return false;
    }
    *out = (int)val;
    return true;
}

static bool parseNonNegativeInt(const char *str, int *out) {
    if (str[0] == '\0') {
        return false;
    }
    for (size_t i = 0; str[i] != '\0'; i++) {
        if (!isdigit((unsigned char)str[i])) {
            return false;
        }
    }
    errno = 0;
    char *endptr = NULL;
    long val = strtol(str, &endptr, 10);
    if (errno == ERANGE || endptr == str || *endptr != '\0' || val < 0 || val > INT_MAX) {
        return false;
    }
    *out = (int)val;
    return true;
}

static bool parseCgpa(const char *str, double *out) {
    if (str[0] == '\0') {
        return false;
    }
    bool sawDigit = false;
    bool sawDot = false;
    for (size_t i = 0; str[i] != '\0'; i++) {
        if (isdigit((unsigned char)str[i])) {
            sawDigit = true;
        } else if (str[i] == '.' && !sawDot) {
            sawDot = true;
        } else {
            return false;
        }
    }
    if (!sawDigit) {
        return false;
    }
    errno = 0;
    char *endptr = NULL;
    double val = strtod(str, &endptr);
    if (errno == ERANGE || endptr == str || *endptr != '\0' || !isfinite(val)) {
        return false;
    }
    if (val < 0.0 || val > 10.0) {
        return false;
    }
    *out = val;
    return true;
}

static bool promptPositiveInt(const char *prompt, int *out) {
    char buf[INPUT_BUF_SIZE];
    while (true) {
        if (!readLine(prompt, buf, sizeof(buf))) {
            return false;
        }
        if (parsePositiveInt(buf, out)) {
            return true;
        }
        printf("  [Error] Please enter a valid positive whole integer (greater than 0).\n");
    }
}

static bool promptName(const char *prompt, char *out, size_t size) {
    char buf[INPUT_BUF_SIZE];
    while (true) {
        if (!readLine(prompt, buf, sizeof(buf))) {
            return false;
        }
        size_t len = strlen(buf);
        if (len >= 2 && len < size) {
            snprintf(out, size, "%s", buf);
            return true;
        }
        if (len < 2) {
            printf("  [Error] Student Name must be at least 2 characters.\n");
        } else {
            printf("  [Error] Student Name must be %zu characters or fewer.\n", size - 1);
        }
    }
}

static bool promptCgpa(const char *prompt, double *out) {
    char buf[INPUT_BUF_SIZE];
    while (true) {
        if (!readLine(prompt, buf, sizeof(buf))) {
            return false;
        }
        if (parseCgpa(buf, out)) {
            return true;
        }
        printf("  [Error] CGPA must be a valid decimal number between 0.00 and 10.00.\n");
    }
}

static void printPath(const int *path, int length) {
    for (int i = 0; i < length; i++) {
        printf("%d", path[i]);
        if (i < length - 1) {
            printf(" -> ");
        }
    }
}

/* ======================= Core BST Operations ======================= */

static StudentNode *createNode(int usn, const char *name, double cgpa) {
    StudentNode *node = (StudentNode *)malloc(sizeof(StudentNode));
    if (node == NULL) {
        fprintf(stderr, "  [Fatal Error] Memory allocation failed for USN %d.\n", usn);
        exit(EXIT_FAILURE);
    }
    node->usn = usn;
    snprintf(node->name, sizeof(node->name), "%s", name);
    node->cgpa = cgpa;
    node->isFrozen = false;
    node->left = NULL;
    node->right = NULL;
    return node;
}

static StudentNode *findNode(StudentNode *root, int usn) {
    StudentNode *current = root;
    while (current != NULL) {
        if (usn == current->usn) {
            return current;
        }
        current = (usn < current->usn) ? current->left : current->right;
    }
    return NULL;
}

/*
 * Freeze 1 node so no further insertions are allowed into it or its subtree.
 */
static void freezeNode(StudentNode *root, int usn, SearchStats *stats) {
    if (root == NULL) {
        printf("\n  [Notice] The Binary Search Tree is empty. Nothing to freeze.\n");
        return;
    }
    StudentNode *target = findNode(root, usn);
    if (target == NULL) {
        printf("\n  [Notice] Student with USN %d not found. Cannot freeze.\n", usn);
        return;
    }
    if (target->isFrozen) {
        printf("\n  [Notice] Node USN %d (%s) is already frozen.\n", target->usn, target->name);
        return;
    }
    if (stats->frozenUsn != 0) {
        StudentNode *existing = findNode(root, stats->frozenUsn);
        if (existing != NULL) {
            printf("\n  [Blocked] Only 1 node can be frozen at a time. "
                   "Unfreeze USN %d (%s) first.\n",
                   existing->usn, existing->name);
        } else {
            printf("\n  [Blocked] Only 1 node can be frozen at a time. "
                   "Unfreeze USN %d first.\n",
                   stats->frozenUsn);
        }
        return;
    }

    target->isFrozen = true;
    stats->frozenUsn = target->usn;
    printf("\n  [Frozen] Node USN %d (%s) is now FROZEN.\n", target->usn, target->name);
    printf("  Further insertions to this node or its subtree are now blocked.\n");
}

static void unfreezeNode(StudentNode *root, SearchStats *stats) {
    if (stats->frozenUsn == 0) {
        printf("\n  [Notice] No node is currently frozen.\n");
        return;
    }
    StudentNode *target = findNode(root, stats->frozenUsn);
    int oldUsn = stats->frozenUsn;
    if (target != NULL) {
        target->isFrozen = false;
        printf("\n  [Unfrozen] Node USN %d (%s) is now unfrozen. "
               "Insertions are allowed again.\n",
               target->usn, target->name);
    } else {
        printf("\n  [Unfrozen] Cleared frozen state for USN %d.\n", oldUsn);
    }
    stats->frozenUsn = 0;
}

static int getNodeCount(const StudentNode *root) {
    if (root == NULL) {
        return 0;
    }
    return 1 + getNodeCount(root->left) + getNodeCount(root->right);
}

static int getLeafCount(const StudentNode *root) {
    if (root == NULL) {
        return 0;
    }
    if (root->left == NULL && root->right == NULL) {
        return 1;
    }
    return getLeafCount(root->left) + getLeafCount(root->right);
}

/* Height convention: empty tree = 0, single root node = 1 */
static int getTreeHeight(const StudentNode *root) {
    if (root == NULL) {
        return 0;
    }
    int leftH = getTreeHeight(root->left);
    int rightH = getTreeHeight(root->right);
    return 1 + (leftH > rightH ? leftH : rightH);
}

/* Frees every node in postorder and sets *root to NULL */
static void freeTree(StudentNode **root) {
    if (root == NULL || *root == NULL) {
        return;
    }
    freeTree(&(*root)->left);
    freeTree(&(*root)->right);
    free(*root);
    *root = NULL;
}

/*
 * Dynamic BST Insertion.
 * Rejects duplicate USNs without allocating memory.
 */
static void insertStudent(StudentNode **root, int usn, const char *name, double cgpa) {
    if (*root == NULL) {
        *root = createNode(usn, name, cgpa);
        printf("\n  [Success] Inserted %s (USN %d, CGPA %.2f) as the ROOT node.\n",
               name, usn, cgpa);
        printf("  Comparisons: 0 | Traversal Path: %d\n", usn);
        return;
    }

    StudentNode *current = *root;
    int path[MAX_PATH_LEN];
    int pathLen = 0;
    int comparisons = 0;

    while (current != NULL) {
        comparisons++;
        if (pathLen < MAX_PATH_LEN) {
            path[pathLen++] = current->usn;
        }

        if (usn == current->usn) {
            printf("\n  [Error] Duplicate USN %d rejected. Record already exists for \"%s\".\n",
                   usn, current->name);
            printf("  Comparisons: %d | Traversal Path: ", comparisons);
            printPath(path, pathLen);
            printf("\n");
            return;
        }

        if (current->isFrozen) {
            printf("\n  [Blocked] Insertion blocked: Node USN %d (%s) is FROZEN.\n",
                   current->usn, current->name);
            printf("  Further insertion to this node or its subtree is not allowed.\n");
            printf("  Comparisons: %d | Stopped At Path: ", comparisons);
            printPath(path, pathLen);
            printf("\n");
            return;
        }

        if (usn < current->usn) {
            if (current->left == NULL) {
                current->left = createNode(usn, name, cgpa);
                if (pathLen < MAX_PATH_LEN) {
                    path[pathLen++] = usn;
                }
                printf("\n  [Success] Inserted %s (USN %d, CGPA %.2f) as LEFT child of USN %d.\n",
                       name, usn, cgpa, current->usn);
                printf("  Comparisons: %d | Traversal Path: ", comparisons);
                printPath(path, pathLen);
                printf("\n");
                return;
            }
            current = current->left;
        } else {
            if (current->right == NULL) {
                current->right = createNode(usn, name, cgpa);
                if (pathLen < MAX_PATH_LEN) {
                    path[pathLen++] = usn;
                }
                printf("\n  [Success] Inserted %s (USN %d, CGPA %.2f) as RIGHT child of USN %d.\n",
                       name, usn, cgpa, current->usn);
                printf("  Comparisons: %d | Traversal Path: ", comparisons);
                printPath(path, pathLen);
                printf("\n");
                return;
            }
            current = current->right;
        }
    }
}

/*
 * Actual BST Search traversal.
 * Records number of comparisons in SearchStats.
 */
static StudentNode *searchStudent(StudentNode *root, int usn, SearchStats *stats) {
    StudentNode *current = root;
    int path[MAX_PATH_LEN];
    int pathLen = 0;
    int comparisons = 0;

    while (current != NULL) {
        comparisons++;
        if (pathLen < MAX_PATH_LEN) {
            path[pathLen++] = current->usn;
        }

        if (usn == current->usn) {
            stats->hasSearched = true;
            stats->lastComparisons = comparisons;

            printf("\n  [Found] Student Record Found!\n");
            printf("  +---------------------------------------------+\n");
            printf("  | USN         : %-29d |\n", current->usn);
            printf("  | Name        : %-29.29s |\n", current->name);
            printf("  | CGPA        : %-29.2f |\n", current->cgpa);
            printf("  | Role        : %-29s |\n",
                   (current == root) ? "Root Node"
                   : (current->left == NULL && current->right == NULL) ? "Leaf Node"
                   : "Internal Node");
            printf("  | Status      : %-29s |\n",
                   current->isFrozen ? "FROZEN (No Insert)" : "Active");
            printf("  | Comparisons : %-29d |\n", comparisons);
            printf("  +---------------------------------------------+\n");
            printf("  Traversal Path: ");
            printPath(path, pathLen);
            printf("\n");
            return current;
        }

        if (usn < current->usn) {
            current = current->left;
        } else {
            current = current->right;
        }
    }

    stats->hasSearched = true;
    stats->lastComparisons = comparisons;
    printf("\n  [Not Found] Student not found (USN %d).\n", usn);
    printf("  Comparisons performed: %d", comparisons);
    if (pathLen > 0) {
        printf(" | Traversal Path: ");
        printPath(path, pathLen);
    }
    printf("\n");
    return NULL;
}

/* Finds minimum node (inorder successor) and tracks its parent */
static StudentNode *findMinWithParent(StudentNode *start, StudentNode *startParent,
                                      StudentNode **outParent) {
    StudentNode *current = start;
    StudentNode *parent = startParent;
    while (current->left != NULL) {
        parent = current;
        current = current->left;
    }
    *outParent = parent;
    return current;
}

/*
 * BST Deletion handling all three cases (including root deletion):
 *   Case 1: Leaf Node        -> free directly
 *   Case 2: One Child        -> replace node with its only child and free
 *   Case 3: Two Children     -> copy inorder successor's full record, then delete successor
 */
static void deleteStudent(StudentNode **root, int usn) {
    StudentNode *current = *root;
    StudentNode *parent = NULL;

    while (current != NULL && current->usn != usn) {
        parent = current;
        if (usn < current->usn) {
            current = current->left;
        } else {
            current = current->right;
        }
    }

    if (current == NULL) {
        printf("\n  [Notice] Student not found. Nothing deleted.\n");
        return;
    }

    if (current->isFrozen) {
        printf("\n  [Blocked] Cannot delete frozen node USN %d (%s). Unfreeze it first.\n",
               current->usn, current->name);
        return;
    }

    bool wasRoot = (current == *root);
    int deletedUsn = current->usn;
    char deletedName[MAX_NAME_LEN];
    snprintf(deletedName, sizeof(deletedName), "%s", current->name);

    /* Case 1: Leaf Node (no children) */
    if (current->left == NULL && current->right == NULL) {
        if (wasRoot) {
            *root = NULL;
        } else if (parent->left == current) {
            parent->left = NULL;
        } else {
            parent->right = NULL;
        }
        free(current);
        printf("\n  [Deleted] Case 1: Leaf Node%s.\n", wasRoot ? " (Root)" : "");
        printf("  Removed USN %d (%s) directly.%s\n",
               deletedUsn, deletedName, wasRoot ? " The BST is now empty." : "");
        return;
    }

    /* Case 2: Node with One Child */
    if (current->left == NULL || current->right == NULL) {
        StudentNode *onlyChild = (current->left != NULL) ? current->left : current->right;
        const char *side = (current->left != NULL) ? "left" : "right";

        if (wasRoot) {
            *root = onlyChild;
        } else if (parent->left == current) {
            parent->left = onlyChild;
        } else {
            parent->right = onlyChild;
        }

        printf("\n  [Deleted] Case 2: Node with One Child%s.\n", wasRoot ? " (Root)" : "");
        printf("  Removed USN %d (%s) and replaced it with its %s child USN %d (%s).\n",
               deletedUsn, deletedName, side, onlyChild->usn, onlyChild->name);
        free(current);
        return;
    }

    /* Case 3: Node with Two Children (Inorder Successor) */
    StudentNode *successorParent = NULL;
    StudentNode *successor = findMinWithParent(current->right, current, &successorParent);

    if (successor->isFrozen) {
        printf("\n  [Blocked] Cannot delete USN %d because its inorder successor "
               "USN %d (%s) is frozen. Unfreeze USN %d first.\n",
               current->usn, successor->usn, successor->name, successor->usn);
        return;
    }

    int successorUsn = successor->usn;
    char successorName[MAX_NAME_LEN];
    double successorCgpa = successor->cgpa;
    snprintf(successorName, sizeof(successorName), "%s", successor->name);

    /* Copy complete student record from inorder successor into target node */
    current->usn = successor->usn;
    snprintf(current->name, sizeof(current->name), "%s", successor->name);
    current->cgpa = successor->cgpa;

    /* Unlink and free the inorder successor (guaranteed to have no left child) */
    if (successorParent->left == successor) {
        successorParent->left = successor->right;
    } else {
        successorParent->right = successor->right;
    }
    free(successor);

    printf("\n  [Deleted] Case 3: Node with Two Children%s.\n", wasRoot ? " (Root)" : "");
    printf("  Replaced USN %d (%s) with inorder successor USN %d (%s, CGPA %.2f) "
           "and deleted the successor node.\n",
           deletedUsn, deletedName, successorUsn, successorName, successorCgpa);
}

/* ======================= Display & Traversals ======================= */

static void inorderTableRows(const StudentNode *node, const StudentNode *root) {
    if (node == NULL) {
        return;
    }
    inorderTableRows(node->left, root);
    printf("  | %-10d | %-30.30s | %-6.2f | %-8s | %-6s |\n",
           node->usn,
           node->name,
           node->cgpa,
           (node == root) ? "ROOT"
           : (node->left == NULL && node->right == NULL) ? "Leaf"
           : "Internal",
           node->isFrozen ? "FROZEN" : "Active");
    inorderTableRows(node->right, root);
}

/* Display all students strictly via BST Inorder Traversal (no separate sorting) */
static void displayAllStudents(const StudentNode *root) {
    printf("\n  === All Students (BST Inorder Traversal: Left -> Root -> Right) ===\n");
    if (root == NULL) {
        printf("  The Binary Search Tree is empty (root = NULL).\n");
        return;
    }
    printf("  +------------+--------------------------------+--------+----------+--------+\n");
    printf("  | USN        | Student Name                   | CGPA   | Role     | Status |\n");
    printf("  +------------+--------------------------------+--------+----------+--------+\n");
    inorderTableRows(root, root);
    printf("  +------------+--------------------------------+--------+----------+--------+\n");
    printf("  Total Records: %d (ascending order directly from inorder traversal)\n",
           getNodeCount(root));
}

static void printInorderSeq(const StudentNode *node, int *count) {
    if (node == NULL) {
        return;
    }
    printInorderSeq(node->left, count);
    if (*count > 0) {
        printf(" -> ");
    }
    printf("%d(%s)", node->usn, node->name);
    (*count)++;
    printInorderSeq(node->right, count);
}

static void printPreorderSeq(const StudentNode *node, int *count) {
    if (node == NULL) {
        return;
    }
    if (*count > 0) {
        printf(" -> ");
    }
    printf("%d(%s)", node->usn, node->name);
    (*count)++;
    printPreorderSeq(node->left, count);
    printPreorderSeq(node->right, count);
}

static void printPostorderSeq(const StudentNode *node, int *count) {
    if (node == NULL) {
        return;
    }
    printPostorderSeq(node->left, count);
    printPostorderSeq(node->right, count);
    if (*count > 0) {
        printf(" -> ");
    }
    printf("%d(%s)", node->usn, node->name);
    (*count)++;
}

/*
 * Optimized BST Range Search: [lower, upper] inclusive.
 * Skips left subtree if lower >= node->usn and right subtree if upper <= node->usn.
 */
static void rangeSearchRecursive(const StudentNode *node, int lower, int upper,
                                 int *matchCount, int *visitedCount, int *prunedCount) {
    if (node == NULL) {
        return;
    }
    (*visitedCount)++;

    if (lower < node->usn) {
        rangeSearchRecursive(node->left, lower, upper, matchCount, visitedCount, prunedCount);
    } else if (node->left != NULL) {
        (*prunedCount)++;
    }

    if (node->usn >= lower && node->usn <= upper) {
        printf("  | %-10d | %-30.30s | %-6.2f |\n", node->usn, node->name, node->cgpa);
        (*matchCount)++;
    }

    if (upper > node->usn) {
        rangeSearchRecursive(node->right, lower, upper, matchCount, visitedCount, prunedCount);
    } else if (node->right != NULL) {
        (*prunedCount)++;
    }
}

static void performRangeSearch(const StudentNode *root, int lower, int upper) {
    printf("\n  === Optimized BST Range Search [%d, %d] ===\n", lower, upper);
    if (root == NULL) {
        printf("  The Binary Search Tree is empty (root = NULL).\n");
        return;
    }

    int matches = 0;
    int visited = 0;
    int pruned = 0;

    printf("  +------------+--------------------------------+--------+\n");
    printf("  | USN        | Student Name                   | CGPA   |\n");
    printf("  +------------+--------------------------------+--------+\n");
    rangeSearchRecursive(root, lower, upper, &matches, &visited, &pruned);
    printf("  +------------+--------------------------------+--------+\n");

    if (matches == 0) {
        printf("  No student records found in range [%d, %d].\n", lower, upper);
    } else {
        printf("  Matches Found: %d (ascending USN order)\n", matches);
    }
    printf("  Nodes Visited: %d | Unnecessary Subtrees Pruned: %d\n", visited, pruned);
}

/* ======================= ASCII Tree Visualization ======================= */

static void printTreeRecursive(const StudentNode *node, const char *prefix,
                               bool isRight, bool isRoot) {
    if (node == NULL) {
        return;
    }

    char nextPrefix[MAX_PREFIX_LEN];

    /* Print right subtree (larger USNs) above */
    if (node->right != NULL) {
        if (isRoot) {
            snprintf(nextPrefix, sizeof(nextPrefix), "    ");
        } else {
            snprintf(nextPrefix, sizeof(nextPrefix), "%s%s", prefix, isRight ? "    " : "|   ");
        }
        printTreeRecursive(node->right, nextPrefix, true, false);
    }

    /* Print current node */
    if (isRoot) {
        printf("  %d [ROOT]%s (%s, %.2f)\n",
               node->usn,
               node->isFrozen ? " [FROZEN]" : "",
               node->name,
               node->cgpa);
    } else {
        printf("  %s%s-- %d [%c]%s (%s, %.2f)\n",
               prefix,
               isRight ? "/" : "\\",
               node->usn,
               isRight ? 'R' : 'L',
               node->isFrozen ? " [FROZEN]" : "",
               node->name,
               node->cgpa);
    }

    /* Print left subtree (smaller USNs) below */
    if (node->left != NULL) {
        if (isRoot) {
            snprintf(nextPrefix, sizeof(nextPrefix), "    ");
        } else {
            snprintf(nextPrefix, sizeof(nextPrefix), "%s%s", prefix, isRight ? "|   " : "    ");
        }
        printTreeRecursive(node->left, nextPrefix, false, false);
    }
}

static void visualizeBST(const StudentNode *root) {
    printf("\n  === Dynamic BST Visualization ===\n");
    if (root == NULL) {
        printf("  The Binary Search Tree is empty (root = NULL).\n");
        printf("  Insert student records to dynamically construct the tree.\n");
        return;
    }
    printf("  Legend: [R] = Right child (> parent) above, [L] = Left child (< parent) below\n\n");
    printTreeRecursive(root, "", false, true);
}

/* ======================= Dashboard & Menus ======================= */

static void printStats(const StudentNode *root, const SearchStats *stats) {
    int total = getNodeCount(root);
    int height = getTreeHeight(root);
    int leaves = getLeafCount(root);

    printf("\n  +----------------------------------------------------------------+\n");
    printf("  |                BST DASHBOARD STATISTICS                        |\n");
    printf("  +----------------------------------------------------------------+\n");
    printf("  | Total Students          : %-36d |\n", total);
    printf("  | Total Nodes             : %-36d |\n", total);
    printf("  | Leaf Nodes              : %-36d |\n", leaves);
    printf("  | Current BST Height      : %-36d |\n", height);
    if (root != NULL) {
        printf("  | Root USN                : %-36d |\n", root->usn);
    } else {
        printf("  | Root USN                : %-36s |\n", "- (Tree is empty)");
    }
    if (stats->hasSearched) {
        printf("  | Last Search Comparisons : %-36d |\n", stats->lastComparisons);
    } else {
        printf("  | Last Search Comparisons : %-36s |\n", "- (No search yet)");
    }
    if (stats->frozenUsn != 0) {
        printf("  | Frozen Node (Max 1)     : %-36d |\n", stats->frozenUsn);
    } else {
        printf("  | Frozen Node (Max 1)     : %-36s |\n", "- (None frozen)");
    }
    printf("  +----------------------------------------------------------------+\n");
}

static void printMenu(const StudentNode *root, const SearchStats *stats) {
    int total = getNodeCount(root);
    int height = getTreeHeight(root);

    printf("\n====================================================================\n");
    printf("  STUDENT RECORD MANAGEMENT SYSTEM (BINARY SEARCH TREE)\n");
    printf("  Dynamic Student Database | Left USN < Parent USN < Right USN\n");
    printf("--------------------------------------------------------------------\n");
    printf("  Students: %d | Height: %d | Root: ", total, height);
    if (root != NULL) {
        printf("%d", root->usn);
    } else {
        printf("EMPTY");
    }
    printf(" | Frozen: ");
    if (stats->frozenUsn != 0) {
        printf("%d", stats->frozenUsn);
    } else {
        printf("NONE");
    }
    printf(" | Search Comps: ");
    if (stats->hasSearched) {
        printf("%d\n", stats->lastComparisons);
    } else {
        printf("-\n");
    }
    printf("--------------------------------------------------------------------\n");
    printf("  1.  Insert Student\n");
    printf("  2.  Search Student (by USN)\n");
    printf("  3.  Delete Student (by USN - Cases 1, 2 & 3)\n");
    printf("  4.  Display All Students (Inorder Table)\n");
    printf("  5.  Range Search (Lower USN to Upper USN)\n");
    printf("  6.  Visualize BST Structure\n");
    printf("  7.  Tree Traversals (Inorder / Preorder / Postorder)\n");
    printf("  8.  View Full Dashboard Statistics\n");
    printf("  9.  Freeze / Unfreeze a Node (Max 1 Frozen Node)\n");
    printf("  10. Reset Tree (Delete All Records)\n");
    printf("  0.  Exit\n");
    printf("====================================================================\n");
}

static void handleTraversalsMenu(const StudentNode *root) {
    if (root == NULL) {
        printf("\n  The Binary Search Tree is empty (root = NULL).\n");
        return;
    }

    printf("\n  Select Traversal:\n");
    printf("    1. Inorder   (Left -> Root -> Right)\n");
    printf("    2. Preorder  (Root -> Left -> Right)\n");
    printf("    3. Postorder (Left -> Right -> Root)\n");
    printf("    4. Show All Three\n");

    char buf[INPUT_BUF_SIZE];
    int choice = 0;
    if (!readLine("  Enter traversal choice (1-4): ", buf, sizeof(buf)) ||
        !parsePositiveInt(buf, &choice) || choice < 1 || choice > 4) {
        printf("  [Error] Invalid traversal option.\n");
        return;
    }

    int count = 0;
    if (choice == 1 || choice == 4) {
        count = 0;
        printf("\n  Inorder   (L -> Root -> R): ");
        printInorderSeq(root, &count);
        printf("\n");
    }
    if (choice == 2 || choice == 4) {
        count = 0;
        printf("  Preorder  (Root -> L -> R): ");
        printPreorderSeq(root, &count);
        printf("\n");
    }
    if (choice == 3 || choice == 4) {
        count = 0;
        printf("  Postorder (L -> R -> Root): ");
        printPostorderSeq(root, &count);
        printf("\n");
    }
}

/* ======================= Main Entry Point ======================= */

int main(void) {
    /* Starts strictly EMPTY — no hardcoded or prepopulated student records */
    StudentNode *root = NULL;
    SearchStats stats = { .hasSearched = false, .lastComparisons = 0, .frozenUsn = 0 };
    char buf[INPUT_BUF_SIZE];

    printf("\n  Initialized an empty Binary Search Tree (root = NULL).\n");
    printf("  All student records are entered manually and allocated dynamically.\n");

    while (true) {
        printMenu(root, &stats);
        if (!readLine("  Select option (0-10): ", buf, sizeof(buf))) {
            printf("\n  EOF detected. Cleaning up memory and exiting...\n");
            break;
        }

        int choice = -1;
        if (!parseNonNegativeInt(buf, &choice) || choice > 10) {
            printf("  [Error] Invalid choice. Please enter a number from 0 to 10.\n");
            continue;
        }

        switch (choice) {
            case 1: {
                int usn = 0;
                char name[MAX_NAME_LEN];
                double cgpa = 0.0;

                printf("\n  --- Insert Student ---\n");
                if (!promptPositiveInt("  Enter USN (positive integer): ", &usn) ||
                    !promptName("  Enter Student Name: ", name, sizeof(name)) ||
                    !promptCgpa("  Enter CGPA (0.00 - 10.00): ", &cgpa)) {
                    freeTree(&root);
                    return 0;
                }
                insertStudent(&root, usn, name, cgpa);
                visualizeBST(root);
                break;
            }
            case 2: {
                int usn = 0;
                printf("\n  --- Search Student ---\n");
                if (!promptPositiveInt("  Enter USN to search: ", &usn)) {
                    freeTree(&root);
                    return 0;
                }
                searchStudent(root, usn, &stats);
                break;
            }
            case 3: {
                int usn = 0;
                printf("\n  --- Delete Student ---\n");
                if (!promptPositiveInt("  Enter USN to delete: ", &usn)) {
                    freeTree(&root);
                    return 0;
                }
                deleteStudent(&root, usn);
                visualizeBST(root);
                break;
            }
            case 4:
                displayAllStudents(root);
                break;
            case 5: {
                int lower = 0;
                int upper = 0;
                printf("\n  --- Range Search ---\n");
                if (!promptPositiveInt("  Enter Lower USN: ", &lower) ||
                    !promptPositiveInt("  Enter Upper USN: ", &upper)) {
                    freeTree(&root);
                    return 0;
                }
                if (lower > upper) {
                    printf("  [Error] Lower USN (%d) cannot be greater than Upper USN (%d).\n",
                           lower, upper);
                    break;
                }
                performRangeSearch(root, lower, upper);
                break;
            }
            case 6:
                visualizeBST(root);
                break;
            case 7:
                handleTraversalsMenu(root);
                break;
            case 8:
                printStats(root, &stats);
                break;
            case 9: {
                printf("\n  --- Freeze / Unfreeze Node (Max 1 Frozen) ---\n");
                if (stats.frozenUsn != 0) {
                    char ans[INPUT_BUF_SIZE];
                    printf("  Currently frozen node: USN %d.\n", stats.frozenUsn);
                    printf("    1. Unfreeze USN %d\n", stats.frozenUsn);
                    printf("    2. Try freezing another USN (will enforce max-1 rule)\n");
                    if (!readLine("  Choose (1-2): ", ans, sizeof(ans))) {
                        freeTree(&root);
                        return 0;
                    }
                    if (strcmp(ans, "1") == 0) {
                        unfreezeNode(root, &stats);
                    } else if (strcmp(ans, "2") == 0) {
                        int usn = 0;
                        if (!promptPositiveInt("  Enter USN to freeze: ", &usn)) {
                            freeTree(&root);
                            return 0;
                        }
                        freezeNode(root, usn, &stats);
                    } else {
                        printf("  [Error] Invalid choice.\n");
                    }
                } else {
                    int usn = 0;
                    if (!promptPositiveInt("  Enter USN to freeze: ", &usn)) {
                        freeTree(&root);
                        return 0;
                    }
                    freezeNode(root, usn, &stats);
                }
                visualizeBST(root);
                break;
            }
            case 10:
                if (root == NULL) {
                    printf("\n  [Notice] The BST is already empty.\n");
                } else {
                    int removed = getNodeCount(root);
                    freeTree(&root);
                    stats.hasSearched = false;
                    stats.lastComparisons = 0;
                    stats.frozenUsn = 0;
                    printf("\n  [Success] Freed %d node(s). BST reset to empty (root = NULL).\n",
                           removed);
                }
                break;
            case 0:
                printf("\n  Freeing all dynamically allocated BST nodes...\n");
                freeTree(&root);
                printf("  Goodbye!\n\n");
                return 0;
        }
    }

    freeTree(&root);
    return 0;
}

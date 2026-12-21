// Reference solutions for the 10 levels, keyed by stable level id (ids stay with their maps).
// Each clears its level using the C++ idea that level teaches. Shared by the test files.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const LEVELS = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/levels.js'), 'utf8') + ';LEVELS');

const solutions = {
  1: 'int main() {\n  moveForward();\n  moveForward();\n  moveForward();\n  return 0;\n}',
  2: 'int main() {\n  moveForward();\n  moveForward();\n  turnRight();\n  moveForward();\n  moveForward();\n  return 0;\n}',
  3: '/* level 3 */\nint main() {\n  moveForward();  // to the gem\n  pickUp();\n  moveForward();\n  moveForward();\n  return 0;\n}',
  4: 'int main() {\n  for (int i = 0; i < 9; i++) {\n    moveForward();\n  }\n  return 0;\n}',
  5: 'int main() {\n  for (int i = 0; i < 5; i++) {\n    pickUp();\n    moveForward();\n  }\n  moveForward();\n  return 0;\n}',
  6: 'int main() {\n  while (!isWallAhead()) {\n    moveForward();\n  }\n  turnRight();\n  while (!isWallAhead()) {\n    moveForward();\n  }\n  return 0;\n}',
  7: `int main() {
  bool goRight = true;
  for (int i = 0; i < 4; i++) {
    while (!isWallAhead()) {
      moveForward();
    }
    if (goRight) {
      turnRight();
    } else {
      turnLeft();
    }
    goRight = !goRight;
  }
  return 0;
}`,
  8: LEVELS.find((l) => l.id === 8).starter.cpp.en,
  9: `int main() {
  while (!isWallAhead()) {
    if (isItemHere()) pickUp();
    moveForward();
  }
  if (isItemHere()) pickUp();
  turnRight(); moveForward(); turnRight();
  while (!isWallAhead()) {
    if (isItemHere()) pickUp();
    moveForward();
  }
  if (isItemHere()) pickUp();
  turnLeft(); moveForward(); turnLeft();
  while (!isWallAhead()) {
    if (isItemHere()) pickUp();
    moveForward();
  }
  return 0;
}`,
  10: `#include <iostream>
using namespace std;

void walkAndCollect(int n);

int main() {
  walkAndCollect(4);
  turnRight();
  walkAndCollect(3);
  turnLeft();
  walkAndCollect(2);
  turnRight();
  walkAndCollect(2);
  return 0;
}

void walkAndCollect(int n) {
  for (int i = 0; i < n; i++) {
    if (isItemHere()) pickUp();
    moveForward();
  }
}`,
};

module.exports = { solutions, LEVELS };

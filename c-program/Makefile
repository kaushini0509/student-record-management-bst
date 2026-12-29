CC      = gcc
CFLAGS  = -std=c11 -Wall -Wextra -Werror -O2
TARGET  = student_bst
SRC     = student_bst.c

all: $(TARGET)

$(TARGET): $(SRC)
	$(CC) $(CFLAGS) -o $(TARGET) $(SRC) -lm

run: $(TARGET)
	./$(TARGET)

sanitize: $(SRC)
	$(CC) -std=c11 -Wall -Wextra -Werror -g -fsanitize=address,undefined -o $(TARGET)_san $(SRC) -lm

clean:
	rm -f $(TARGET) $(TARGET)_san

.PHONY: all run sanitize clean

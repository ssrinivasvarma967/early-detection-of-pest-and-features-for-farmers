n = 8
board = []

for i in range(n):
    col = int(input("Enter column (1-8): ")) - 1

    if col in board or any(abs(col-board[j]) == i-j for j in range(i)):
        print("Invalid Solution")
        break

    board.append(col)

else:
    print("Valid Solution")

    for col in board:
        print(" ".join("Q" if j == col else "-" for j in range(n)))
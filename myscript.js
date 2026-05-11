let displayText = "0";
let outputText = "";
let expressionStr = "0"
let decimal = false;

function add(a, b) {
    return a + b;
}

function subtract(a, b) {
    return a - b;
}

function multiply(a, b) {
    return a * b;
}

function divide(a, b) {
    return a / b;
}

function operate(expression) {
    // Split string by spaces
    let tokens = expression.trim().split(" ").filter(t => t !== "");
    // PASS 0: handle %
    for (let i = 0; i < tokens.length; i++) {
        if (tokens[i] === "%") {
            let num = Number(tokens[i - 1]);
            let percent = num / 100;

            tokens.splice(i - 1, 2, percent.toString());
            i--;
        }
    }

    // FIRST PASS: handle * and /
    let i = 0;
    while (i < tokens.length) {
        if (tokens[i] === "*" || tokens[i] === "/") {
            let operator = tokens[i];
            let left = Number(tokens[i - 1]);
            let right = Number(tokens[i + 1]);
            let result;
            if (operator === "*") {
                result = left * right;
            } else {
                result = left / right;
            }
            // Replace left op right with result
            tokens.splice(i - 1, 3, result.toString());
            // Move back one step
            i--;
        } else {
            i++;
        }
    }

    // SECOND PASS: handle + and -
    let result = Number(tokens[0]);
    for (let i = 1; i < tokens.length; i += 2) {
        let operator = tokens[i];
        let number = Number(tokens[i + 1]);
        if (operator === "+") {
            result += number;
        } else if (operator === "-") {
            result -= number;
        }
    }
    return result; 
}

function formatNumber(num) {
    if (!isFinite(num)) return "Error";

    if (num === "") {
        return "";
    }

    // convert to number in case it's a string
    num = Number(num);

    // if it's an integer, show no decimals
    if (Number.isInteger(num)) {
        return num.toString();
    }

    // otherwise limit decimals (optional precision cap)
    return parseFloat(num.toFixed(8)).toString();
}

function displayExpression(text) {
    let display = document.querySelector(".row.display > .top");
    display.textContent = text;
}

function displayOutput(output) {
    let display = document.querySelector(".row.display > .bot");
    display.textContent = formatNumber(output);
}

function clearOutputText() {
    outputText = "";
    displayOutput(outputText);
}

function allClear() {
    outputText = "";
    displayText = "0";
    expressionStr = "0"
    decimal = false;
    operator = false;
    displayOutput(outputText);
    displayExpression(displayText);
}

function clear() {
    let tokens = expressionStr.split(" ");
    let operators = "-+/*%"
    let last = tokens[tokens.length - 1];

    if (operators.includes(last)) {
        expressionStr = expressionStr.slice(0, expressionStr.length - 3);
        displayText = displayText.slice(0, displayText.length - 3);
        operator = false;
    }
    else {
        expressionStr = expressionStr.slice(0, expressionStr.length - 1);
        displayText = displayText.slice(0, displayText.length - 1);
    }

    outputText = "";
    displayOutput(outputText);
    displayExpression(displayText);
}

function hookButtons() {

    // hook number buttons to backend
    let numBtns = document.querySelectorAll(".btn.num");
    numBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            let last = expressionStr.trim().split(" ").at(-1);
            let a = e.target.id;
            if (!last.includes("%")) {
                clearOutputText();
                if (displayText !== "0") {
                    displayText += a;
                    expressionStr += a;
                }
                else {
                    displayText = a;
                    expressionStr = a;
                }
                displayExpression(displayText);
            }
            e.target.blur();
        })
    });

    // hook operator buttons to backend
    let opBtns = document.querySelectorAll(".btn.op");
    opBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            let last = expressionStr.trim().split(" ").at(-1);
            if (!"*/-+".includes(last)) {
                clearOutputText();
                if (e.target.id == "percent") {
                    if (!"%".includes(last)) {
                        displayText += "% ";
                        expressionStr += " % ";
                        displayExpression(displayText);
                    }
                }
                else if (e.target.id == "divide") {
                    displayText += " / ";
                    expressionStr += " / ";
                    displayExpression(displayText);
                }
                else if (e.target.id == "times") {
                    displayText += " \u00D7 ";
                    expressionStr += " * ";
                    displayExpression(displayText);
                }
                else if (e.target.id == "minus") {
                    displayText += " - ";
                    expressionStr += " - ";
                    displayExpression(displayText);
                }
                else if (e.target.id == "plus") {
                    displayText += " + ";
                    expressionStr += " + ";
                    displayExpression(displayText);
                }
                else if (e.target.id == "decimal") {
                    if (!last.includes(".")) {
                        displayText += ".";
                        expressionStr += ".";
                        displayExpression(displayText);
                    }
                }
            }
            if (e.target.id == "equals") {
                let output = operate(expressionStr);
                displayOutput(output)
            }

            e.target.blur();
        })
    })

    // hook edit buttons to backend
    let editBtns = document.querySelectorAll(".btn.edit");
    editBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            let editType = e.target.id;
            if (editType == "allclear") {
                allClear();
            }
            else {
                clear();
            }
            e.target.blur();
        })
    })
}

function hookKeyboard() {
    document.addEventListener("keydown", (e) => {
        let last = expressionStr.split(" ").at(-1);

        // Operators
        if ("*/-+%".includes(e.key)) {
            if (!"*/-+%".includes(last)) {
                clearOutputText();
                if (e.key == "*") {
                    displayText += " \u00D7 ";
                    expressionStr += " * ";
                    displayExpression(displayText);
                }
                else {
                    displayText += ` ${e.key} `;
                    expressionStr += ` ${e.key} `;
                    displayExpression(displayText);
                }
            }
        }

        // Numbers
        if ("0123456789".includes(e.key)) {
            clearOutputText();

            if (displayText !== "0") {
                displayText += e.key;
                expressionStr += e.key;
            } else {
                displayText = e.key;
                expressionStr = e.key;
            }
            displayExpression(displayText);
        }

        // Decimal key
        if (e.key === ".") {
            if (!last.includes(".")) {
                clearOutputText();
                displayText += ".";
                expressionStr += ".";
                displayExpression(displayText);
            }
        }

        // Enter key
        if (e.key === "Enter") {
            let output = operate(expressionStr);
            displayOutput(output);
        }

        // Backspace key
        if (e.key === "Backspace") {
            clear();
        }
    });
}

displayExpression(displayText);
hookButtons();
hookKeyboard();
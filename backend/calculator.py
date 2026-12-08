# نسخه پایتونی منطق ماشین‌حساب (برای توسعه یا اجرای مستقل بک‌اند)

def calculate(first, second, operation):
    if operation == "+":
        return first + second
    if operation == "-":
        return first - second
    if operation == "*":
        return first * second
    if operation == "/":
        if second == 0:
            raise ValueError("تقسیم بر صفر امکان‌پذیر نیست.")
        return first / second
    raise ValueError("عملیات نامعتبر است.")


if __name__ == "__main__":
    print("ماشین‌حساب پایتون")
    a = float(input("عدد اول: "))
    op = input("عملیات (+, -, *, /): ").strip()
    b = float(input("عدد دوم: "))
    try:
        print("نتیجه:", calculate(a, b, op))
    except ValueError as error:
        print("خطا:", error)

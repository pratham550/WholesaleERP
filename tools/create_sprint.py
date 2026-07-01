#!/usr/bin/env python3

"""
WholesaleERP Developer Toolkit
------------------------------

Creates folder structure and files for each sprint.

Usage:

python create_sprint.py

Author:
WholesaleERP
"""

from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent

BACKEND = ROOT / "backend" / "app"

FRONTEND = ROOT / "frontend" / "src"


def create(path: Path):
    path.mkdir(parents=True, exist_ok=True)
    print(f"[DIR ] {path}")


def touch(path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)

    if not path.exists():
        path.touch()
        print(f"[FILE] {path}")
    else:
        print(f"[SKIP] {path}")


def sprint4():

    print("\nCreating Sprint 4...\n")

    backend = [

        "api/product.py",

        "models/product.py",

        "schemas/product.py",

        "services/product_service.py",

        "repositories/product_repository.py"

    ]

    frontend = [

        "components/products/ProductForm.jsx",

        "components/products/ProductModal.jsx",

        "components/products/ProductTable.jsx",

        "components/products/ProductToolbar.jsx",

        "pages/Products.jsx",

        "services/productService.js",

        "hooks/useProducts.js"

    ]

    for file in backend:

        touch(BACKEND / file)

    for file in frontend:

        touch(FRONTEND / file)


def sprint5():

    print("\nCreating Sprint 5...\n")

    backend = [

        "api/customer.py",

        "models/customer.py",

        "schemas/customer.py",

        "services/customer_service.py",

        "repositories/customer_repository.py"

    ]

    frontend = [

        "components/customers/CustomerForm.jsx",

        "components/customers/CustomerModal.jsx",

        "components/customers/CustomerTable.jsx",

        "pages/Customers.jsx",

        "services/customerService.js"

    ]

    for file in backend:

        touch(BACKEND / file)

    for file in frontend:

        touch(FRONTEND / file)


def sprint6():

    print("\nCreating Sprint 6...\n")

    backend = [

        "api/order.py",

        "models/order.py",

        "schemas/order.py",

        "services/order_service.py",

        "repositories/order_repository.py"

    ]

    frontend = [

        "components/orders/OrderForm.jsx",

        "components/orders/OrderTable.jsx",

        "pages/Orders.jsx",

        "services/orderService.js"

    ]

    for file in backend:

        touch(BACKEND / file)

    for file in frontend:

        touch(FRONTEND / file)


def main():

    print("\nWholesaleERP Developer Toolkit\n")

    print("1. Sprint 4 - Products")

    print("2. Sprint 5 - Customers")

    print("3. Sprint 6 - Orders")

    print()

    choice = input("Select Sprint : ")

    if choice == "1":

        sprint4()

    elif choice == "2":

        sprint5()

    elif choice == "3":

        sprint6()

    else:

        print("Invalid choice")


if __name__ == "__main__":

    main()
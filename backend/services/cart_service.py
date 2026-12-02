import sqlite3
import json
from typing import Dict, Any, List
from config import DB_PATH
from services.data_loader import get_cleaned_data

def init_db():
    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS cart_items (
            product_id TEXT PRIMARY KEY,
            quantity INTEGER NOT NULL DEFAULT 1,
            added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS simulated_interactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            interaction_type TEXT NOT NULL,
            product_id TEXT,
            metadata TEXT,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()

# Initialize DB on module import
init_db()

def get_cart_contents() -> Dict[str, Any]:
    df = get_cleaned_data()
    # Dedup on product_id so product metadata lookup is 1:1
    product_lookup = df.drop_duplicates(subset=['product_id']).set_index('product_id').to_dict(orient='index')

    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()
    cursor.execute("SELECT product_id, quantity FROM cart_items")
    rows = cursor.fetchall()
    conn.close()

    items = []
    total_items = 0
    subtotal = 0.0
    original_total = 0.0

    for pid, qty in rows:
        if pid in product_lookup:
            prod = product_lookup[pid]
            disc_price = float(prod['discounted_price'])
            act_price = float(prod['actual_price'])
            item_subtotal = round(disc_price * qty, 2)
            item_orig = round(act_price * qty, 2)
            savings = round(item_orig - item_subtotal, 2)

            items.append({
                "product_id": pid,
                "product_name": str(prod['product_name']),
                "discounted_price": disc_price,
                "actual_price": act_price,
                "discount_percentage": float(prod['discount_percentage']),
                "quantity": int(qty),
                "savings": savings,
                "total_price": item_subtotal,
                "img_link": str(prod['img_link'])
            })
            total_items += int(qty)
            subtotal += item_subtotal
            original_total += item_orig

    total_savings = round(original_total - subtotal, 2)

    return {
        "items": items,
        "total_items": total_items,
        "subtotal": round(subtotal, 2),
        "original_total": round(original_total, 2),
        "total_savings": max(0.0, total_savings)
    }

def add_to_cart(product_id: str, quantity: int = 1) -> Dict[str, Any]:
    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()
    cursor.execute("SELECT quantity FROM cart_items WHERE product_id = ?", (product_id,))
    row = cursor.fetchone()
    if row:
        new_qty = row[0] + quantity
        cursor.execute("UPDATE cart_items SET quantity = ? WHERE product_id = ?", (new_qty, product_id))
    else:
        cursor.execute("INSERT INTO cart_items (product_id, quantity) VALUES (?, ?)", (product_id, quantity))
    
    # Log interaction
    cursor.execute(
        "INSERT INTO simulated_interactions (interaction_type, product_id, metadata) VALUES (?, ?, ?)",
        ("add_to_cart", product_id, json.dumps({"quantity": quantity}))
    )
    conn.commit()
    conn.close()
    return get_cart_contents()

def update_cart_item(product_id: str, quantity: int) -> Dict[str, Any]:
    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()
    if quantity <= 0:
        cursor.execute("DELETE FROM cart_items WHERE product_id = ?", (product_id,))
    else:
        cursor.execute("UPDATE cart_items SET quantity = ? WHERE product_id = ?", (quantity, product_id))
    conn.commit()
    conn.close()
    return get_cart_contents()

def remove_from_cart(product_id: str) -> Dict[str, Any]:
    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()
    cursor.execute("DELETE FROM cart_items WHERE product_id = ?", (product_id,))
    cursor.execute(
        "INSERT INTO simulated_interactions (interaction_type, product_id, metadata) VALUES (?, ?, ?)",
        ("remove_from_cart", product_id, json.dumps({}))
    )
    conn.commit()
    conn.close()
    return get_cart_contents()

def clear_cart() -> Dict[str, Any]:
    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()
    cursor.execute("DELETE FROM cart_items")
    conn.commit()
    conn.close()
    return get_cart_contents()

def simulate_checkout(customer_name: str = "Demo Faculty Reviewer") -> Dict[str, Any]:
    cart = get_cart_contents()
    if cart["total_items"] == 0:
        return {
            "success": False,
            "message": "Shopping cart is empty. Please add products first."
        }
    
    import uuid
    order_id = f"SHOP-{uuid.uuid4().hex[:8].upper()}"

    # Clear cart after simulated order
    clear_cart()

    return {
        "success": True,
        "order_id": order_id,
        "customer_name": customer_name,
        "items_ordered": cart["items"],
        "total_items": cart["total_items"],
        "final_subtotal": cart["subtotal"],
        "total_savings": cart["total_savings"],
        "disclaimer": "SIMULATED CHECKOUT: Order confirmed successfully in system database."
    }

# filepath: app.py
from flask import Flask, render_template, request, jsonify
import json
import os
from datetime import datetime

app = Flask(__name__)

DATA_FILE = 'restaurant_data.json'

# Initialize data file if it doesn't exist
def init_data():
    if not os.path.exists(DATA_FILE):
        data = {
            "menu": [
                {"id": 1, "name": "Pizza Margherita", "category": "Main", "price": 12.99, "description": "Classic tomato and mozzarella"},
                {"id": 2, "name": "Caesar Salad", "category": "Starter", "price": 8.99, "description": "Romaine lettuce with caesar dressing"},
                {"id": 3, "name": "Grilled Salmon", "category": "Main", "price": 18.99, "description": "Fresh salmon with vegetables"},
                {"id": 4, "name": "Chocolate Cake", "category": "Dessert", "price": 6.99, "description": "Rich chocolate dessert"}
            ],
            "orders": [],
            "tables": [
                {"id": 1, "number": 1, "capacity": 4, "status": "available"},
                {"id": 2, "number": 2, "capacity": 2, "status": "available"},
                {"id": 3, "number": 3, "capacity": 6, "status": "available"},
                {"id": 4, "number": 4, "capacity": 4, "status": "available"},
                {"id": 5, "number": 5, "capacity": 8, "status": "available"}
            ],
            "customers": []
        }
        save_data(data)
        return data
    return load_data()

def load_data():
    with open(DATA_FILE, 'r') as f:
        return json.load(f)

def save_data(data):
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=4)

# Routes
@app.route('/')
def index():
    return render_template('index.html')

# Menu API
@app.route('/api/menu', methods=['GET'])
def get_menu():
    data = load_data()
    return jsonify(data['menu'])

@app.route('/api/menu', methods=['POST'])
def add_menu_item():
    data = load_data()
    item = request.json
    item['id'] = len(data['menu']) + 1
    data['menu'].append(item)
    save_data(data)
    return jsonify(item), 201

@app.route('/api/menu/<int:item_id>', methods=['PUT'])
def update_menu_item(item_id):
    data = load_data()
    for item in data['menu']:
        if item['id'] == item_id:
            item.update(request.json)
            item['id'] = item_id
            save_data(data)
            return jsonify(item)
    return jsonify({"error": "Item not found"}), 404

@app.route('/api/menu/<int:item_id>', methods=['DELETE'])
def delete_menu_item(item_id):
    data = load_data()
    data['menu'] = [item for item in data['menu'] if item['id'] != item_id]
    save_data(data)
    return jsonify({"message": "Deleted"})

# Orders API
@app.route('/api/orders', methods=['GET'])
def get_orders():
    data = load_data()
    return jsonify(data['orders'])

@app.route('/api/orders', methods=['POST'])
def add_order():
    data = load_data()
    order = request.json
    order['id'] = len(data['orders']) + 1
    order['date'] = datetime.now().strftime("%Y-%m-%d %H:%M")
    order['status'] = 'pending'
    data['orders'].append(order)
    save_data(data)
    return jsonify(order), 201

@app.route('/api/orders/<int:order_id>', methods=['PUT'])
def update_order(order_id):
    data = load_data()
    for order in data['orders']:
        if order['id'] == order_id:
            order.update(request.json)
            save_data(data)
            return jsonify(order)
    return jsonify({"error": "Order not found"}), 404

# Tables API
@app.route('/api/tables', methods=['GET'])
def get_tables():
    data = load_data()
    return jsonify(data['tables'])

@app.route('/api/tables/<int:table_id>', methods=['PUT'])
def update_table(table_id):
    data = load_data()
    for table in data['tables']:
        if table['id'] == table_id:
            table.update(request.json)
            save_data(data)
            return jsonify(table)
    return jsonify({"error": "Table not found"}), 404

# Customers API
@app.route('/api/customers', methods=['GET'])
def get_customers():
    data = load_data()
    return jsonify(data['customers'])

@app.route('/api/customers', methods=['POST'])
def add_customer():
    data = load_data()
    customer = request.json
    customer['id'] = len(data['customers']) + 1
    customer['created_at'] = datetime.now().strftime("%Y-%m-%d")
    data['customers'].append(customer)
    save_data(data)
    return jsonify(customer), 201

if __name__ == '__main__':
    init_data()
    app.run(debug=True, port=5000)
// filepath: static/js/app.js

// Tab switching
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        tab.classList.add('active');
        document.getElementById(tab.dataset.tab).classList.add('active');
    });
});

// Show/Hide forms
function showAddForm(section) {
    document.getElementById(`${section}-form`).classList.remove('hidden');
}

function hideForm(section) {
    document.getElementById(`${section}-form`).classList.add('hidden');
    clearForm(section);
}

function clearForm(section) {
    const form = document.getElementById(`${section}-form`);
    form.querySelectorAll('input, select').forEach(input => {
        if (input.tagName === 'SELECT') {
            input.selectedIndex = 0;
        } else {
            input.value = '';
        }
    });
}

// Menu Functions
async function loadMenu() {
    try {
        const response = await fetch('/api/menu');
        const items = await response.json();
        const grid = document.getElementById('menu-grid');
        
        if (items.length === 0) {
            grid.innerHTML = '<div class="empty-state">No menu items yet. Add your first item!</div>';
            return;
        }
        
        grid.innerHTML = items.map(item => `
            <div class="card">
                <h3>${item.name}</h3>
                <span class="category">${item.category}</span>
                <p class="description">${item.description || ''}</p>
                <div class="price">$${item.price.toFixed(2)}</div>
                <div class="actions">
                    <button class="btn btn-danger" onclick="deleteMenuItem(${item.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading menu:', error);
    }
}

async function addMenuItem() {
    const item = {
        name: document.getElementById('menu-name').value,
        category: document.getElementById('menu-category').value,
        price: parseFloat(document.getElementById('menu-price').value),
        description: document.getElementById('menu-description').value
    };
    
    if (!item.name || !item.price) {
        alert('Please fill in required fields');
        return;
    }
    
    try {
        await fetch('/api/menu', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        });
        hideForm('menu');
        loadMenu();
    } catch (error) {
        console.error('Error adding menu item:', error);
    }
}

async function deleteMenuItem(id) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    try {
        await fetch(`/api/menu/${id}`, { method: 'DELETE' });
        loadMenu();
    } catch (error) {
        console.error('Error deleting menu item:', error);
    }
}

// Orders Functions
async function loadOrders() {
    try {
        const response = await fetch('/api/orders');
        const orders = await response.json();
        const list = document.getElementById('orders-list');
        
        if (orders.length === 0) {
            list.innerHTML = '<div class="empty-state">No orders yet. Create your first order!</div>';
            return;
        }
        
        list.innerHTML = orders.map(order => `
            <div class="list-item">
                <div class="list-item-info">
                    <h4>Order #${order.id}</h4>
                    <p>Customer: ${order.customer || 'N/A'}</p>
                    <p>Items: ${order.items || 'N/A'}</p>
                    <p>Date: ${order.date || 'N/A'}</p>
                </div>
                <div>
                    <span class="status ${order.status}">${order.status}</span>
                    <div class="actions" style="margin-top: 10px;">
                        <button class="btn btn-primary" onclick="updateOrderStatus(${order.id}, 'ready')">Ready</button>
                        <button class="btn btn-danger" onclick="deleteOrder(${order.id})">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

async function addOrder() {
    const order = {
        customer: document.getElementById('order-customer').value,
        items: document.getElementById('order-items').value,
        total: parseFloat(document.getElementById('order-total').value) || 0,
        status: document.getElementById('order-status').value
    };
    
    if (!order.customer || !order.items) {
        alert('Please fill in required fields');
        return;
    }
    
    try {
        await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        });
        hideForm('orders');
        loadOrders();
    } catch (error) {
        console.error('Error adding order:', error);
    }
}

async function updateOrderStatus(id, status) {
    try {
        await fetch(`/api/orders/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: status })
        });
        loadOrders();
    } catch (error) {
        console.error('Error updating order:', error);
    }
}

async function deleteOrder(id) {
    if (!confirm('Are you sure you want to delete this order?')) return;
    
    try {
        await fetch(`/api/orders/${id}`, { method: 'DELETE' });
        loadOrders();
    } catch (error) {
        console.error('Error deleting order:', error);
    }
}

// Tables Functions
async function loadTables() {
    try {
        const response = await fetch('/api/tables');
        const tables = await response.json();
        const grid = document.getElementById('tables-grid');
        
        grid.innerHTML = tables.map(table => `
            <div class="card">
                <h3>Table ${table.number}</h3>
                <p>Capacity: ${table.capacity} seats</p>
                <span class="status ${table.status}">${table.status}</span>
                <div class="actions" style="margin-top: 15px;">
                    <button class="btn btn-primary" onclick="toggleTableStatus(${table.id}, '${table.status}')">
                        ${table.status === 'available' ? ' Occupy' : ' Free'}
                    </button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading tables:', error);
    }
}

async function toggleTableStatus(id, currentStatus) {
    const newStatus = currentStatus === 'available' ? 'occupied' : 'available';
    
    try {
        await fetch(`/api/tables/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        loadTables();
    } catch (error) {
        console.error('Error updating table:', error);
    }
}

// Customers Functions
async function loadCustomers() {
    try {
        const response = await fetch('/api/customers');
        const customers = await response.json();
        const list = document.getElementById('customers-list');
        
        if (customers.length === 0) {
            list.innerHTML = '<div class="empty-state">No customers yet. Add your first customer!</div>';
            return;
        }
        
        list.innerHTML = customers.map(customer => `
            <div class="list-item">
                <div class="list-item-info">
                    <h4>${customer.name}</h4>
                    <p>Phone: ${customer.phone || 'N/A'}</p>
                    <p>Email: ${customer.email || 'N/A'}</p>
                    <p>Since: ${customer.created_at || 'N/A'}</p>
                </div>
                <button class="btn btn-danger" onclick="deleteCustomer(${customer.id})">Delete</button>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading customers:', error);
    }
}

async function addCustomer() {
    const customer = {
        name: document.getElementById('customer-name').value,
        phone: document.getElementById('customer-phone').value,
        email: document.getElementById('customer-email').value
    };
    
    if (!customer.name) {
        alert('Please enter customer name');
        return;
    }
    
    try {
        await fetch('/api/customers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(customer)
        });
        hideForm('customers');
        loadCustomers();
    } catch (error) {
        console.error('Error adding customer:', error);
    }
}

async function deleteCustomer(id) {
    if (!confirm('Are you sure you want to delete this customer?')) return;
    
    try {
        await fetch(`/api/customers/${id}`, { method: 'DELETE' });
        loadCustomers();
    } catch (error) {
        console.error('Error deleting customer:', error);
    }
}

// Load all data on page load
document.addEventListener('DOMContentLoaded', () => {
    loadMenu();
    loadOrders();
    loadTables();
    loadCustomers();
});
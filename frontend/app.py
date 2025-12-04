from flask import Flask, render_template, flash, redirect, url_for, request, session, jsonify
from dotenv import load_dotenv
import os
from datetime import datetime, timedelta
import random

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY') or 'dev_key_for_testing'

# Função de filtro para formatar preço
def format_price(value):
    """
    Formata um valor numérico como moeda brasileira.
    
    :param value: Valor numérico a ser formatado
    :return: String formatada como moeda
    """
    try:
        return f"R$ {value:.2f}".replace('.', ',')
    except (ValueError, TypeError):
        return value

# Registrar o filtro personalizado
app.jinja_env.filters['format_price'] = format_price

# Dados de exemplo para o cardápio
HORARIOS_DISPONIVEIS = [
    '11:30', '12:00', '12:30', '13:00', '13:30',
    '19:00', '19:30', '20:00', '20:30', '21:00'
]

@app.route('/')
def home():
    return render_template('home.html')

@app.route('/cardapio')
def cardapio():
    return render_template('cardapio.html')

@app.route('/pedido')
def pedido():
    pedido = session.get('pedido_atual', None)
    return render_template('pedido.html', pedido=pedido)

@app.route('/finalizar_pedido', methods=['POST'])
def finalizar_pedido():
    # Tenta receber os itens do pedido via JSON (fetch) ou formulário (fallback)
    if request.is_json:
        data = request.get_json()
        itens = data.get('itens', [])
    else:
        # Fallback para formulário tradicional
        itens = []
        nomes = request.form.getlist('item')
        quantidades = request.form.getlist('quantidade')
        precos = request.form.getlist('preco')
        imagens = request.form.getlist('image')
        for nome, qtd, preco, img in zip(nomes, quantidades, precos, imagens):
            try:
                qtd_int = int(qtd)
                preco_float = float(preco)
            except (ValueError, TypeError):
                flash(f'Item "{nome}" com quantidade ou preço inválido. Pedido não processado.', 'error')
                continue
            itens.append({
                'name': nome,
                'quantity': qtd_int,
                'price': preco_float,
                'image': img
            })
    if not itens:
        flash('Nenhum item no pedido.', 'error')
        return redirect(url_for('cardapio'))

    pedido_id = random.randint(1000, 9999)
    subtotal = sum(item['price'] * item['quantity'] for item in itens)
    taxa_entrega = 5.00
    total = subtotal + taxa_entrega
    pedido = {
        'id': pedido_id,
        'status': 1,  # Pedido recebido
        'status_texto': 'Pedido Recebido',
        'tempo_restante': 30,
        'progresso': 25,
        'itens': itens,
        'subtotal': subtotal,
        'taxa_entrega': taxa_entrega,
        'total': total
    }
    session['pedido_atual'] = pedido
    return redirect(url_for('rastreio'))

@app.route('/rastreio')
def rastreio():
    pedido = session.get('pedido_atual', None)
    if not pedido:
        flash('Nenhum pedido encontrado.', 'error')
        return redirect(url_for('cardapio'))
    return render_template('rastreio.html', pedido=pedido)

@app.route('/reserva', methods=['GET', 'POST'])
def reserva():
    if request.method == 'POST':
        flash('Sua reserva foi realizada com sucesso!', 'success')
        return redirect(url_for('reserva'))
    
    hoje = datetime.now().strftime('%Y-%m-%d')
    return render_template('reserva.html', 
                         hoje=hoje, 
                         horarios_disponiveis=HORARIOS_DISPONIVEIS)

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        flash('Login realizado com sucesso!', 'success')
        return redirect(url_for('home'))
    return render_template('login.html')

# Erros personalizados
@app.errorhandler(404)
def not_found(e):
    return render_template("errors/404.html"), 404

@app.errorhandler(500)
def server_error(e):
    return render_template("errors/505.html"), 500

# Executar app
if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5000)
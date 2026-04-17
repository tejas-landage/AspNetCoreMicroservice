import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

interface QA       { question: string; answer: string; }
interface LangUI   { botName: string; online: string; searchPlaceholder: string; pageHelpLabel: string; questionsLabel: string; searchBrowse: string; welcomePrefix: string; }
interface PageFaq  { title: string; icon: string; description: string; items: QA[]; }
interface LangData { name: string; flag: string; ui: LangUI; faq: Record<string, PageFaq>; }

// ─────────────────────────────────────────────────────────────────────────────
//  TRANSLATIONS
// ─────────────────────────────────────────────────────────────────────────────
const LANGS: Record<string, LangData> = {

  en: {
    name: 'English', flag: '🇺🇸',
    ui: { botName: 'MicroStore Help Center', online: 'Online', searchPlaceholder: 'Search help for this page…', pageHelpLabel: 'PAGE HELP', questionsLabel: 'questions', searchBrowse: 'Search or browse by topic', welcomePrefix: 'Current page:' },
    faq: {
      dashboard: { title: 'Dashboard', icon: '🏠', description: 'Monitor all services, stats and quick navigation from the central dashboard view.', items: [
        { question: 'What is MicroStore?', answer: 'MicroStore is a microservices demo app built with ASP.NET Core 8 (backend) and Angular 21 (frontend). It has 4 independent services — Product, Order, Customer, Inventory — all routed through an Ocelot API Gateway.' },
        { question: 'How many microservices are there?', answer: '4 business microservices:\n• ProductService → Port 5001\n• OrderService   → Port 5002\n• CustomerService → Port 5003\n• InventoryService → Port 5004\n\nPlus API Gateway on Port 5100 and Angular Frontend on Port 4200.' },
        { question: 'What do the stat cards do?', answer: 'Every stat card is clickable:\n• Total Products → Products list\n• Total Orders → Orders list\n• Total Revenue → Orders list\n• Pending Orders → Orders (Pending filter)\n• Customers → Customers list\n• Low/Out of Stock → Inventory list' },
        { question: 'How do I open Swagger / API Docs?', answer: 'Click the API buttons in Quick Actions:\n• Products API → localhost:5001/swagger\n• Orders API  → localhost:5002/swagger\n• Customer API → localhost:5003/swagger\n• Inventory API → localhost:5004/swagger' },
        { question: 'What tech stack is used?', answer: 'Backend: ASP.NET Core 8 Web API\nGateway: Ocelot\nFrontend: Angular 21 (standalone + lazy loading)\nTools: Cursor IDE + Claude AI' },
        { question: 'What is the API Gateway?', answer: 'The Ocelot API Gateway runs on port 5100 and acts as a single entry point for all microservices. The Angular frontend always calls port 5100, and Ocelot routes each request to the correct downstream service.' },
      ]},
      products: { title: 'Products', icon: '📦', description: 'Add, edit, search and delete products across all categories from the Products screen.', items: [
        { question: 'How do I add a product?', answer: 'Click "➕ Add Product" at the top right. Fill in Name, Category, Price, Stock and Description, then click "Create Product".' },
        { question: 'How do I edit a product?', answer: 'Click anywhere on a product card. The edit form opens pre-filled. Update the fields and click "Update Product".' },
        { question: 'How do I delete a product?', answer: 'Click 🗑️ on a product card. A confirmation modal appears. Click "Yes, Delete" to confirm permanently.' },
        { question: 'What categories exist?', answer: 'Electronics, Furniture, Sports, Books, Accessories.' },
        { question: 'How do I search products?', answer: 'Use the search bar at the top. It filters by product name in real time as you type.' },
        { question: 'What fields are required?', answer: 'Name and Price are required. Category defaults to Electronics. Stock defaults to 0 if left empty.' },
      ]},
      orders: { title: 'Orders', icon: '🛒', description: 'Create and manage customer orders, track statuses, and filter by delivery stage.', items: [
        { question: 'How do I create an order?', answer: 'Click "➕ New Order". Enter Customer Name and Email, add items via "+ Add Item", then click "Place Order".' },
        { question: 'What are the order statuses?', answer: '⏳ Pending → ⚙️ Processing → 🚚 Shipped → ✅ Delivered\n❌ Cancelled — can be set at any time from the status dropdown.' },
        { question: 'How do I filter orders by status?', answer: 'Use the status pills at the top: All | Pending | Processing | Shipped | Delivered | Cancelled.' },
        { question: 'How do I edit an order?', answer: 'Click anywhere on an order card to open the edit form with all existing data pre-loaded.' },
        { question: 'How do I update order status?', answer: 'Use the status dropdown on the order card — changes apply instantly without opening the edit form.' },
        { question: 'What happens if I place an order with no items?', answer: 'An error banner appears: "Please add at least one item to the order." You must add at least one product item before placing the order.' },
      ]},
      customers: { title: 'Customers', icon: '👥', description: 'Manage customer profiles, toggle active/inactive status, and view contact details.', items: [
        { question: 'How do I add a customer?', answer: 'Click "➕ Add Customer". Fill in Name (required), Email (required), Phone, Address, City, Country and Status.' },
        { question: 'How do I edit a customer?', answer: 'Click anywhere on a customer card to open the edit form pre-filled with existing data.' },
        { question: 'What is Active vs Inactive?', answer: '"Active" — current customers who can place orders.\n"Inactive" — deactivated accounts. Toggle via the Status dropdown in the edit form.' },
        { question: 'How do I filter customers?', answer: 'Use the filter pills: All | Active | Inactive.' },
        { question: 'How do I delete a customer?', answer: 'Click 🗑️ on a customer card. A confirmation modal appears — click "Yes, Delete" to confirm.' },
        { question: 'What fields are required for a customer?', answer: 'Name and Email are both required. Email must be a valid format. All other fields (Phone, Address, City, Country) are optional.' },
      ]},
      inventory: { title: 'Inventory', icon: '🏭', description: 'Monitor stock levels, adjust quantities, flag low stock and track total inventory value.', items: [
        { question: 'What are the stock statuses?', answer: '✅ In Stock — above minimum threshold\n⚠️ Low Stock — below Min Stock level\n❌ Out of Stock — quantity is 0\n\nStatuses update automatically on every stock adjustment.' },
        { question: 'How do I adjust stock?', answer: 'Click "⚖️ Adjust Stock" on any item card. Enter a positive number to restock or a negative number to deduct. Select a reason and click "Apply".' },
        { question: 'What is the Min Stock field?', answer: 'The minimum quantity threshold. When current stock drops below this number the item is automatically flagged as "Low Stock".' },
        { question: 'How do I filter by stock status?', answer: 'Use the filter pills: All | In Stock | Low Stock | Out of Stock.' },
        { question: 'What is Total Value?', answer: 'Total Value = Current Stock × Unit Cost, summed across every inventory item in all warehouses.' },
        { question: 'What reasons can I use when adjusting stock?', answer: 'Restock, Sale, Damage, Return, Correction, Transfer.' },
      ]},
    }
  },

  hi: {
    name: 'हिंदी', flag: '🇮🇳',
    ui: { botName: 'माइक्रोस्टोर हेल्प सेंटर', online: 'ऑनलाइन', searchPlaceholder: 'इस पृष्ठ के लिए मदद खोजें…', pageHelpLabel: 'पृष्ठ सहायता', questionsLabel: 'प्रश्न', searchBrowse: 'विषय के अनुसार खोजें', welcomePrefix: 'वर्तमान पृष्ठ:' },
    faq: {
      dashboard: { title: 'डैशबोर्ड', icon: '🏠', description: 'केंद्रीय डैशबोर्ड से सभी सेवाएँ, आँकड़े और त्वरित नेविगेशन।', items: [
        { question: 'MicroStore क्या है?', answer: 'MicroStore एक माइक्रोसर्विसेज डेमो ऐप है जो ASP.NET Core 8 और Angular 21 से बना है। इसमें 4 स्वतंत्र सेवाएँ हैं जो Ocelot API Gateway के माध्यम से जुड़ी हैं।' },
        { question: 'कितनी माइक्रोसर्विसेज हैं?', answer: '4 बिज़नेस माइक्रोसर्विसेज:\n• ProductService → पोर्ट 5001\n• OrderService → पोर्ट 5002\n• CustomerService → पोर्ट 5003\n• InventoryService → पोर्ट 5004\n\nसाथ में API Gateway (5100) और Angular (4200)।' },
        { question: 'स्टेट कार्ड क्या करते हैं?', answer: 'हर कार्ड क्लिक करने योग्य है:\n• कुल उत्पाद → उत्पाद सूची\n• कुल ऑर्डर → ऑर्डर सूची\n• कुल राजस्व → ऑर्डर सूची\n• पेंडिंग ऑर्डर → पेंडिंग फ़िल्टर\n• ग्राहक → ग्राहक सूची\n• कम स्टॉक → इन्वेंटरी सूची' },
        { question: 'Swagger कैसे खोलें?', answer: 'Quick Actions में API बटन क्लिक करें:\n• localhost:5001/swagger (Products)\n• localhost:5002/swagger (Orders)\n• localhost:5003/swagger (Customers)\n• localhost:5004/swagger (Inventory)' },
        { question: 'टेक स्टैक क्या है?', answer: 'Backend: ASP.NET Core 8\nGateway: Ocelot\nFrontend: Angular 21\nTools: Cursor IDE + Claude AI' },
        { question: 'API Gateway क्या है?', answer: 'Ocelot API Gateway पोर्ट 5100 पर चलता है और सभी माइक्रोसर्विसेज के लिए एकल प्रवेश बिंदु के रूप में कार्य करता है।' },
      ]},
      products: { title: 'उत्पाद', icon: '📦', description: 'सभी श्रेणियों में उत्पाद जोड़ें, संपादित करें, खोजें और हटाएं।', items: [
        { question: 'उत्पाद कैसे जोड़ें?', answer: '"➕ Add Product" बटन क्लिक करें। नाम, श्रेणी, मूल्य, स्टॉक और विवरण भरें, फिर "Create Product" क्लिक करें।' },
        { question: 'उत्पाद कैसे संपादित करें?', answer: 'किसी भी उत्पाद कार्ड पर क्लिक करें। एडिट फ़ॉर्म खुलेगा। फील्ड अपडेट करके "Update Product" क्लिक करें।' },
        { question: 'उत्पाद कैसे हटाएं?', answer: 'उत्पाद कार्ड पर 🗑️ क्लिक करें। पुष्टि मोडल में "Yes, Delete" क्लिक करें।' },
        { question: 'कौन सी श्रेणियां हैं?', answer: 'Electronics, Furniture, Sports, Books, Accessories।' },
        { question: 'उत्पाद कैसे खोजें?', answer: 'ऊपर सर्च बार में नाम टाइप करें — रियल टाइम फ़िल्टर होता है।' },
        { question: 'कौन से फील्ड अनिवार्य हैं?', answer: 'Name और Price अनिवार्य हैं। Category डिफ़ॉल्ट Electronics है। Stock खाली छोड़ने पर 0 होता है।' },
      ]},
      orders: { title: 'ऑर्डर', icon: '🛒', description: 'ग्राहक ऑर्डर बनाएं और प्रबंधित करें, स्टेटस ट्रैक करें।', items: [
        { question: 'ऑर्डर कैसे बनाएं?', answer: '"➕ New Order" क्लिक करें। ग्राहक का नाम और ईमेल भरें, "+ Add Item" से उत्पाद जोड़ें, फिर "Place Order" क्लिक करें।' },
        { question: 'ऑर्डर स्टेटस क्या होते हैं?', answer: '⏳ Pending → ⚙️ Processing → 🚚 Shipped → ✅ Delivered\n❌ Cancelled — किसी भी समय सेट किया जा सकता है।' },
        { question: 'ऑर्डर फ़िल्टर कैसे करें?', answer: 'स्टेटस पिल्स: All | Pending | Processing | Shipped | Delivered | Cancelled।' },
        { question: 'ऑर्डर कैसे संपादित करें?', answer: 'किसी भी ऑर्डर कार्ड पर क्लिक करें — एडिट फ़ॉर्म खुलेगा।' },
        { question: 'स्टेटस कैसे अपडेट करें?', answer: 'ऑर्डर कार्ड पर स्टेटस ड्रॉपडाउन से तुरंत बदलें।' },
        { question: 'बिना आइटम के ऑर्डर क्या होता है?', answer: 'एरर बैनर दिखता है: "कृपया ऑर्डर में कम से कम एक आइटम जोड़ें।"' },
      ]},
      customers: { title: 'ग्राहक', icon: '👥', description: 'ग्राहक प्रोफाइल प्रबंधित करें और Active/Inactive स्टेटस टॉगल करें।', items: [
        { question: 'ग्राहक कैसे जोड़ें?', answer: '"➕ Add Customer" क्लिक करें। नाम (अनिवार्य), ईमेल (अनिवार्य), फ़ोन, पता, शहर, देश और स्टेटस भरें।' },
        { question: 'ग्राहक कैसे संपादित करें?', answer: 'किसी भी ग्राहक कार्ड पर क्लिक करें — एडिट फ़ॉर्म खुलेगा।' },
        { question: 'Active और Inactive में क्या अंतर है?', answer: '"Active" — ऑर्डर कर सकते हैं। "Inactive" — निष्क्रिय खाते।' },
        { question: 'ग्राहक फ़िल्टर कैसे करें?', answer: 'फ़िल्टर पिल्स: All | Active | Inactive।' },
        { question: 'ग्राहक कैसे हटाएं?', answer: '🗑️ क्लिक करें और पॉपअप में पुष्टि करें।' },
        { question: 'कौन से फील्ड अनिवार्य हैं?', answer: 'Name और Email अनिवार्य हैं। Email वैध फ़ॉर्मेट में होना चाहिए।' },
      ]},
      inventory: { title: 'इन्वेंटरी', icon: '🏭', description: 'स्टॉक स्तर मॉनिटर करें, मात्रा समायोजित करें और कुल मूल्य ट्रैक करें।', items: [
        { question: 'स्टॉक स्टेटस क्या होते हैं?', answer: '✅ In Stock — न्यूनतम सीमा से ऊपर\n⚠️ Low Stock — Min Stock से नीचे\n❌ Out of Stock — मात्रा 0' },
        { question: 'स्टॉक कैसे एडजस्ट करें?', answer: '"⚖️ Adjust Stock" क्लिक करें। पॉजिटिव = रिस्टॉक, नेगेटिव = कटौती। कारण चुनें और "Apply" क्लिक करें।' },
        { question: 'Min Stock क्या है?', answer: 'वह न्यूनतम मात्रा जिसके नीचे आइटम "Low Stock" हो जाता है।' },
        { question: 'इन्वेंटरी फ़िल्टर कैसे करें?', answer: 'All | In Stock | Low Stock | Out of Stock।' },
        { question: 'Total Value क्या है?', answer: 'Total Value = Current Stock × Unit Cost — सभी आइटम्स में।' },
        { question: 'एडजस्टमेंट के कारण क्या हैं?', answer: 'Restock, Sale, Damage, Return, Correction, Transfer।' },
      ]},
    }
  },

  es: {
    name: 'Español', flag: '🇪🇸',
    ui: { botName: 'Centro de Ayuda MicroStore', online: 'En línea', searchPlaceholder: 'Buscar ayuda para esta página…', pageHelpLabel: 'AYUDA DE PÁGINA', questionsLabel: 'preguntas', searchBrowse: 'Buscar o explorar por tema', welcomePrefix: 'Página actual:' },
    faq: {
      dashboard: { title: 'Panel de Control', icon: '🏠', description: 'Supervise todos los servicios, estadísticas y navegación rápida desde el panel central.', items: [
        { question: '¿Qué es MicroStore?', answer: 'MicroStore es una aplicación demo de microservicios con ASP.NET Core 8 y Angular 21, con 4 servicios independientes a través de un API Gateway Ocelot.' },
        { question: '¿Cuántos microservicios hay?', answer: '4 microservicios:\n• ProductService → Puerto 5001\n• OrderService → Puerto 5002\n• CustomerService → Puerto 5003\n• InventoryService → Puerto 5004\n\nMás API Gateway (5100) y Angular (4200).' },
        { question: '¿Qué hacen las tarjetas estadísticas?', answer: 'Cada tarjeta es clicable:\n• Total Productos → lista de productos\n• Total Pedidos → lista de pedidos\n• Ingresos → lista de pedidos\n• Pedidos Pendientes → filtro pendiente\n• Clientes → lista de clientes\n• Stock bajo → inventario' },
        { question: '¿Cómo abro Swagger?', answer: '• localhost:5001/swagger (Products)\n• localhost:5002/swagger (Orders)\n• localhost:5003/swagger (Customers)\n• localhost:5004/swagger (Inventory)' },
        { question: '¿Qué tecnologías se usan?', answer: 'Backend: ASP.NET Core 8\nGateway: Ocelot\nFrontend: Angular 21\nHerramientas: Cursor IDE + Claude AI' },
        { question: '¿Qué es el API Gateway?', answer: 'Ocelot en el puerto 5100 actúa como punto de entrada único para todos los microservicios.' },
      ]},
      products: { title: 'Productos', icon: '📦', description: 'Agrega, edita, busca y elimina productos en todas las categorías.', items: [
        { question: '¿Cómo agrego un producto?', answer: 'Haz clic en "➕ Add Product". Completa Nombre, Categoría, Precio, Stock y Descripción, luego "Create Product".' },
        { question: '¿Cómo edito un producto?', answer: 'Haz clic en cualquier tarjeta de producto para abrir el formulario de edición.' },
        { question: '¿Cómo elimino un producto?', answer: 'Haz clic en 🗑️ y confirma en el modal.' },
        { question: '¿Qué categorías hay?', answer: 'Electronics, Furniture, Sports, Books, Accessories.' },
        { question: '¿Cómo busco productos?', answer: 'Usa la barra de búsqueda — filtra por nombre en tiempo real.' },
        { question: '¿Qué campos son obligatorios?', answer: 'Nombre y Precio son obligatorios. Categoría por defecto es Electronics.' },
      ]},
      orders: { title: 'Pedidos', icon: '🛒', description: 'Crea y gestiona pedidos de clientes, rastrea estados y filtra por etapa.', items: [
        { question: '¿Cómo creo un pedido?', answer: 'Clic en "➕ New Order". Nombre y email del cliente, agrega artículos con "+ Add Item", luego "Place Order".' },
        { question: '¿Cuáles son los estados?', answer: '⏳ Pending → ⚙️ Processing → 🚚 Shipped → ✅ Delivered\n❌ Cancelled' },
        { question: '¿Cómo filtro pedidos?', answer: 'All | Pending | Processing | Shipped | Delivered | Cancelled.' },
        { question: '¿Cómo edito un pedido?', answer: 'Clic en cualquier tarjeta de pedido.' },
        { question: '¿Cómo actualizo el estado?', answer: 'Usa el desplegable de estado en la tarjeta — cambio inmediato.' },
        { question: '¿Qué pasa si coloco pedido sin artículos?', answer: 'Aparece un error: "Por favor agrega al menos un artículo al pedido."' },
      ]},
      customers: { title: 'Clientes', icon: '👥', description: 'Gestiona perfiles de clientes y alterna entre estado activo/inactivo.', items: [
        { question: '¿Cómo agrego un cliente?', answer: 'Clic en "➕ Add Customer". Nombre (obligatorio), Email (obligatorio), Teléfono, Dirección, Ciudad, País y Estado.' },
        { question: '¿Cómo edito un cliente?', answer: 'Clic en cualquier tarjeta de cliente.' },
        { question: '¿Active vs Inactive?', answer: '"Active" — pueden hacer pedidos. "Inactive" — cuentas desactivadas.' },
        { question: '¿Cómo filtro clientes?', answer: 'All | Active | Inactive.' },
        { question: '¿Cómo elimino un cliente?', answer: 'Clic en 🗑️ y confirma en el popup.' },
        { question: '¿Qué campos son obligatorios?', answer: 'Nombre y Email son obligatorios. Email debe tener formato válido.' },
      ]},
      inventory: { title: 'Inventario', icon: '🏭', description: 'Supervisa niveles de stock, ajusta cantidades y rastrea el valor total del inventario.', items: [
        { question: '¿Cuáles son los estados de stock?', answer: '✅ In Stock — sobre el mínimo\n⚠️ Low Stock — bajo el mínimo\n❌ Out of Stock — cantidad 0' },
        { question: '¿Cómo ajusto el stock?', answer: 'Clic en "⚖️ Adjust Stock". Positivo = reposición, negativo = descuento. Motivo y "Apply".' },
        { question: '¿Qué es Min Stock?', answer: 'La cantidad mínima antes de marcar el artículo como "Low Stock".' },
        { question: '¿Cómo filtro el inventario?', answer: 'All | In Stock | Low Stock | Out of Stock.' },
        { question: '¿Qué es Total Value?', answer: 'Valor total = Stock actual × Costo unitario de todos los artículos.' },
        { question: '¿Qué motivos puedo usar al ajustar?', answer: 'Restock, Sale, Damage, Return, Correction, Transfer.' },
      ]},
    }
  },

  fr: {
    name: 'Français', flag: '🇫🇷',
    ui: { botName: 'Centre d\'Aide MicroStore', online: 'En ligne', searchPlaceholder: 'Rechercher de l\'aide pour cette page…', pageHelpLabel: 'AIDE DE PAGE', questionsLabel: 'questions', searchBrowse: 'Rechercher ou parcourir par sujet', welcomePrefix: 'Page actuelle :' },
    faq: {
      dashboard: { title: 'Tableau de Bord', icon: '🏠', description: 'Surveillez tous les services, statistiques et navigation rapide depuis le tableau de bord central.', items: [
        { question: 'Qu\'est-ce que MicroStore ?', answer: 'MicroStore est une application de démonstration de microservices avec ASP.NET Core 8 et Angular 21, avec 4 services indépendants via un API Gateway Ocelot.' },
        { question: 'Combien de microservices ?', answer: '4 microservices :\n• ProductService → Port 5001\n• OrderService → Port 5002\n• CustomerService → Port 5003\n• InventoryService → Port 5004\n\nPlus API Gateway (5100) et Angular (4200).' },
        { question: 'À quoi servent les cartes ?', answer: 'Chaque carte est cliquable :\n• Total Produits → liste des produits\n• Total Commandes → commandes\n• Revenus → commandes\n• En attente → filtre Pending\n• Clients → clients\n• Stock faible → inventaire' },
        { question: 'Comment ouvrir Swagger ?', answer: '• localhost:5001/swagger\n• localhost:5002/swagger\n• localhost:5003/swagger\n• localhost:5004/swagger' },
        { question: 'Quelle pile technologique ?', answer: 'Backend : ASP.NET Core 8\nGateway : Ocelot\nFrontend : Angular 21\nOutils : Cursor IDE + Claude AI' },
        { question: 'Qu\'est-ce que l\'API Gateway ?', answer: 'Ocelot sur le port 5100 est le point d\'entrée unique pour tous les microservices.' },
      ]},
      products: { title: 'Produits', icon: '📦', description: 'Ajoutez, modifiez, recherchez et supprimez des produits dans toutes les catégories.', items: [
        { question: 'Comment ajouter un produit ?', answer: 'Cliquez sur "➕ Add Product". Remplissez Nom, Catégorie, Prix, Stock et Description, puis "Create Product".' },
        { question: 'Comment modifier un produit ?', answer: 'Cliquez sur n\'importe quelle fiche produit pour ouvrir le formulaire de modification.' },
        { question: 'Comment supprimer un produit ?', answer: 'Cliquez sur 🗑️ et confirmez dans la boîte de dialogue.' },
        { question: 'Quelles catégories existent ?', answer: 'Electronics, Furniture, Sports, Books, Accessories.' },
        { question: 'Comment rechercher des produits ?', answer: 'Utilisez la barre de recherche — filtre en temps réel par nom.' },
        { question: 'Quels champs sont obligatoires ?', answer: 'Nom et Prix sont obligatoires. La catégorie par défaut est Electronics.' },
      ]},
      orders: { title: 'Commandes', icon: '🛒', description: 'Créez et gérez les commandes clients, suivez les statuts et filtrez par étape.', items: [
        { question: 'Comment créer une commande ?', answer: 'Cliquez sur "➕ New Order". Nom et email du client, ajoutez des articles via "+ Add Item", puis "Place Order".' },
        { question: 'Quels sont les statuts ?', answer: '⏳ Pending → ⚙️ Processing → 🚚 Shipped → ✅ Delivered\n❌ Cancelled' },
        { question: 'Comment filtrer les commandes ?', answer: 'All | Pending | Processing | Shipped | Delivered | Cancelled.' },
        { question: 'Comment modifier une commande ?', answer: 'Cliquez sur n\'importe quelle fiche commande.' },
        { question: 'Comment mettre à jour le statut ?', answer: 'Utilisez la liste déroulante de statut sur la fiche.' },
        { question: 'Que se passe-t-il sans articles ?', answer: 'Un message d\'erreur apparaît : "Veuillez ajouter au moins un article à la commande."' },
      ]},
      customers: { title: 'Clients', icon: '👥', description: 'Gérez les profils clients et basculez entre le statut actif/inactif.', items: [
        { question: 'Comment ajouter un client ?', answer: 'Cliquez sur "➕ Add Customer". Nom (obligatoire), Email (obligatoire), Téléphone, Adresse, Ville, Pays et Statut.' },
        { question: 'Comment modifier un client ?', answer: 'Cliquez sur n\'importe quelle fiche client.' },
        { question: 'Active vs Inactive ?', answer: '"Active" — peuvent passer des commandes. "Inactive" — comptes désactivés.' },
        { question: 'Comment filtrer les clients ?', answer: 'All | Active | Inactive.' },
        { question: 'Comment supprimer un client ?', answer: 'Cliquez sur 🗑️ et confirmez dans la fenêtre contextuelle.' },
        { question: 'Quels champs sont obligatoires ?', answer: 'Nom et Email sont obligatoires. L\'email doit avoir un format valide.' },
      ]},
      inventory: { title: 'Inventaire', icon: '🏭', description: 'Surveillez les niveaux de stock, ajustez les quantités et suivez la valeur totale.', items: [
        { question: 'Quels sont les statuts de stock ?', answer: '✅ In Stock — au-dessus du seuil\n⚠️ Low Stock — en-dessous du minimum\n❌ Out of Stock — quantité 0' },
        { question: 'Comment ajuster le stock ?', answer: 'Cliquez sur "⚖️ Adjust Stock". Positif = réapprovisionnement, négatif = déduction. Motif et "Apply".' },
        { question: 'Qu\'est-ce que Min Stock ?', answer: 'La quantité minimale en dessous de laquelle l\'article devient "Low Stock".' },
        { question: 'Comment filtrer l\'inventaire ?', answer: 'All | In Stock | Low Stock | Out of Stock.' },
        { question: 'Qu\'est-ce que Total Value ?', answer: 'Valeur totale = Stock actuel × Coût unitaire de tous les articles.' },
        { question: 'Quels motifs pour l\'ajustement ?', answer: 'Restock, Sale, Damage, Return, Correction, Transfer.' },
      ]},
    }
  },

  de: {
    name: 'Deutsch', flag: '🇩🇪',
    ui: { botName: 'MicroStore Hilfe-Center', online: 'Online', searchPlaceholder: 'Hilfe für diese Seite suchen…', pageHelpLabel: 'SEITENHILFE', questionsLabel: 'Fragen', searchBrowse: 'Nach Thema suchen oder stöbern', welcomePrefix: 'Aktuelle Seite:' },
    faq: {
      dashboard: { title: 'Dashboard', icon: '🏠', description: 'Überwachen Sie alle Dienste, Statistiken und Navigation vom zentralen Dashboard.', items: [
        { question: 'Was ist MicroStore?', answer: 'MicroStore ist eine Microservices-Demo-App mit ASP.NET Core 8 und Angular 21, mit 4 unabhängigen Diensten über ein Ocelot API Gateway.' },
        { question: 'Wie viele Microservices gibt es?', answer: '4 Business-Microservices:\n• ProductService → Port 5001\n• OrderService → Port 5002\n• CustomerService → Port 5003\n• InventoryService → Port 5004\n\nPlus API Gateway (5100) und Angular (4200).' },
        { question: 'Was machen die Stat-Karten?', answer: 'Jede Karte ist anklickbar:\n• Produkte → Produktliste\n• Bestellungen → Bestellliste\n• Umsatz → Bestellliste\n• Offene → Ausstehend-Filter\n• Kunden → Kundenliste\n• Niedriger Bestand → Inventar' },
        { question: 'Wie öffne ich Swagger?', answer: '• localhost:5001/swagger\n• localhost:5002/swagger\n• localhost:5003/swagger\n• localhost:5004/swagger' },
        { question: 'Welcher Tech-Stack?', answer: 'Backend: ASP.NET Core 8\nGateway: Ocelot\nFrontend: Angular 21\nTools: Cursor IDE + Claude AI' },
        { question: 'Was ist das API Gateway?', answer: 'Ocelot läuft auf Port 5100 und ist der einzelne Einstiegspunkt für alle Microservices.' },
      ]},
      products: { title: 'Produkte', icon: '📦', description: 'Produkte in allen Kategorien hinzufügen, bearbeiten, suchen und löschen.', items: [
        { question: 'Wie füge ich ein Produkt hinzu?', answer: 'Klicken Sie auf "➕ Add Product". Name, Kategorie, Preis, Bestand und Beschreibung ausfüllen, dann "Create Product".' },
        { question: 'Wie bearbeite ich ein Produkt?', answer: 'Klicken Sie auf eine Produktkarte, um das Bearbeitungsformular zu öffnen.' },
        { question: 'Wie lösche ich ein Produkt?', answer: 'Klicken Sie auf 🗑️ und bestätigen Sie im Modal.' },
        { question: 'Welche Kategorien gibt es?', answer: 'Electronics, Furniture, Sports, Books, Accessories.' },
        { question: 'Wie suche ich Produkte?', answer: 'Nutzen Sie die Suchleiste — filtert Namen in Echtzeit.' },
        { question: 'Welche Felder sind Pflichtfelder?', answer: 'Name und Preis sind Pflichtfelder. Standardkategorie ist Electronics.' },
      ]},
      orders: { title: 'Bestellungen', icon: '🛒', description: 'Kundenbestellungen erstellen und verwalten, Status verfolgen und filtern.', items: [
        { question: 'Wie erstelle ich eine Bestellung?', answer: 'Klicken Sie auf "➕ New Order". Kundendaten eingeben, Artikel über "+ Add Item" hinzufügen, dann "Place Order".' },
        { question: 'Welche Status gibt es?', answer: '⏳ Pending → ⚙️ Processing → 🚚 Shipped → ✅ Delivered\n❌ Cancelled' },
        { question: 'Wie filtere ich Bestellungen?', answer: 'All | Pending | Processing | Shipped | Delivered | Cancelled.' },
        { question: 'Wie bearbeite ich eine Bestellung?', answer: 'Klicken Sie auf eine Bestellkarte.' },
        { question: 'Wie aktualisiere ich den Status?', answer: 'Nutzen Sie das Status-Dropdown auf der Karte.' },
        { question: 'Was passiert ohne Artikel?', answer: 'Eine Fehlermeldung erscheint: "Bitte fügen Sie mindestens einen Artikel hinzu."' },
      ]},
      customers: { title: 'Kunden', icon: '👥', description: 'Kundenprofile verwalten und zwischen aktivem/inaktivem Status umschalten.', items: [
        { question: 'Wie füge ich einen Kunden hinzu?', answer: 'Klicken Sie auf "➕ Add Customer". Name (Pflicht), E-Mail (Pflicht), Telefon, Adresse, Stadt, Land und Status.' },
        { question: 'Wie bearbeite ich einen Kunden?', answer: 'Klicken Sie auf eine Kundenkarte.' },
        { question: 'Active vs. Inactive?', answer: '"Active" — können Bestellungen aufgeben. "Inactive" — deaktivierte Konten.' },
        { question: 'Wie filtere ich Kunden?', answer: 'All | Active | Inactive.' },
        { question: 'Wie lösche ich einen Kunden?', answer: 'Klicken Sie auf 🗑️ und bestätigen Sie im Popup.' },
        { question: 'Welche Felder sind Pflichtfelder?', answer: 'Name und E-Mail sind Pflichtfelder. E-Mail muss ein gültiges Format haben.' },
      ]},
      inventory: { title: 'Inventar', icon: '🏭', description: 'Lagerbestände überwachen, Mengen anpassen und Gesamtwert verfolgen.', items: [
        { question: 'Was sind die Bestandsstatus?', answer: '✅ Auf Lager\n⚠️ Niedriger Bestand\n❌ Nicht vorrätig' },
        { question: 'Wie passe ich den Bestand an?', answer: 'Klicken Sie auf "⚖️ Adjust Stock". Positiv = Auffüllen, negativ = Abzug. Grund auswählen und "Apply".' },
        { question: 'Was ist Min Stock?', answer: 'Die Mindestmenge, unter der ein Artikel als "Low Stock" markiert wird.' },
        { question: 'Wie filtere ich das Inventar?', answer: 'All | In Stock | Low Stock | Out of Stock.' },
        { question: 'Was ist Total Value?', answer: 'Gesamtwert = Aktueller Bestand × Stückkosten aller Artikel.' },
        { question: 'Welche Gründe gibt es für Anpassungen?', answer: 'Restock, Sale, Damage, Return, Correction, Transfer.' },
      ]},
    }
  },
};

const PAGE_KEYS = ['dashboard', 'products', 'orders', 'customers', 'inventory'];

// ─────────────────────────────────────────────────────────────────────────────
@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- ── Floating toggle button ── -->
    <button class="help-fab" (click)="toggle()" [class.open]="isOpen" title="Help Center">
      <span *ngIf="!isOpen" class="fab-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      </span>
      <span *ngIf="isOpen" class="fab-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </span>
    </button>

    <!-- ── Help Panel ── -->
    <div class="help-panel" [class.visible]="isOpen" (click)="closeMenus()">

      <!-- Header -->
      <div class="panel-header">
        <div class="header-left">
          <div class="header-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <div>
            <div class="header-title">{{ ui.botName }}</div>
            <div class="header-sub">{{ ui.welcomePrefix }} {{ currentFaq.title }}</div>
          </div>
        </div>
        <div class="header-actions">
          <!-- Language -->
          <div class="lang-wrap" (click)="$event.stopPropagation()">
            <button class="icon-btn" (click)="showLangMenu = !showLangMenu; showSearch = false" title="Change language">
              <span style="font-size:1.1rem">{{ activeLang.flag }}</span>
            </button>
            <div class="lang-dropdown" *ngIf="showLangMenu">
              <button *ngFor="let l of langList" class="lang-opt" [class.active]="selectedLang === l.key" (click)="setLanguage(l.key)">
                <span>{{ l.flag }}</span><span>{{ l.name }}</span>
                <svg *ngIf="selectedLang === l.key" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1a73e8" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
              </button>
            </div>
          </div>
          <!-- Close -->
          <button class="icon-btn" (click)="toggle()" title="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>

      <!-- Search bar -->
      <div class="search-section">
        <div class="search-input-wrap">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input #searchRef class="search-input" [(ngModel)]="searchQuery" [placeholder]="ui.searchPlaceholder" (input)="onSearch()" />
          <button *ngIf="searchQuery" class="search-clear" (click)="clearSearch()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>

      <!-- Page Help section -->
      <div class="page-help-section">
        <div class="page-help-header">
          <span class="page-label">{{ ui.pageHelpLabel }}</span>
          <select class="page-select" [(ngModel)]="selectedPage" (change)="onPageChange()">
            <option *ngFor="let p of pageList" [value]="p.key">{{ p.icon }} {{ p.title }}</option>
          </select>
        </div>
        <div class="faq-title">{{ currentFaq.title }} FAQs</div>
        <div class="faq-desc">{{ currentFaq.description }}</div>
        <div class="faq-meta" *ngIf="!searchQuery">
          <span class="meta-pill count-pill">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            {{ filteredItems.length }} {{ ui.questionsLabel }}
          </span>
          <button class="meta-pill search-pill" (click)="focusSearch()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            {{ ui.searchBrowse }}
          </button>
        </div>
        <div class="search-results-label" *ngIf="searchQuery">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          {{ filteredItems.length }} result{{ filteredItems.length !== 1 ? 's' : '' }} for "{{ searchQuery }}"
        </div>
      </div>

      <!-- Accordion FAQ list -->
      <div class="faq-list">
        <div *ngIf="filteredItems.length === 0" class="no-results">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" stroke-width="1.5" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <p>No results found</p>
        </div>
        <div *ngFor="let qa of filteredItems; let i = index" class="faq-item" [class.expanded]="openItems.has(i)">
          <button class="faq-question" (click)="toggleItem(i)">
            <span class="question-text">{{ qa.question }}</span>
            <span class="chevron" [class.rotated]="openItems.has(i)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2.5" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>
            </span>
          </button>
          <div class="faq-answer" [class.open]="openItems.has(i)">
            <div class="answer-content" [innerHTML]="formatAnswer(qa.answer)"></div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="panel-footer">
        <span class="footer-dot"></span> Powered by MicroStore AI Help
      </div>
    </div>
  `,
  styles: [`
    /* ── FAB Button ── */
    .help-fab {
      position: fixed; bottom: 28px; right: 28px; z-index: 8000;
      width: 52px; height: 52px; border-radius: 50%; border: none;
      background: linear-gradient(135deg, #1a56db, #1e40af);
      color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 20px rgba(26,86,219,0.45);
      transition: all 0.25s cubic-bezier(.34,1.56,.64,1);
    }
    .help-fab:hover { transform: translateY(-3px) scale(1.08); box-shadow: 0 8px 28px rgba(26,86,219,0.55); }
    .help-fab.open { background: linear-gradient(135deg,#4b5563,#374151); box-shadow: 0 4px 16px rgba(0,0,0,0.3); }
    .fab-icon { display: flex; align-items: center; justify-content: center; }

    /* ── Panel ── */
    .help-panel {
      position: fixed; bottom: 92px; right: 28px; z-index: 7999;
      width: 420px; max-width: calc(100vw - 40px);
      max-height: calc(100vh - 120px);
      background: #fff; border-radius: 16px;
      box-shadow: 0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06);
      display: flex; flex-direction: column; overflow: hidden;
      transform: scale(0.9) translateY(16px); opacity: 0; pointer-events: none;
      transition: all 0.28s cubic-bezier(.34,1.56,.64,1);
      transform-origin: bottom right;
    }
    .help-panel.visible { transform: scale(1) translateY(0); opacity: 1; pointer-events: all; }

    /* ── Header ── */
    .panel-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 1rem 1.125rem;
      background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #1d4ed8 100%);
      flex-shrink: 0;
    }
    .header-left { display: flex; align-items: center; gap: 0.65rem; }
    .header-icon {
      width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0;
      background: rgba(255,255,255,0.18); border: 1.5px solid rgba(255,255,255,0.25);
      display: flex; align-items: center; justify-content: center; color: #fff;
    }
    .header-title { color: #fff; font-weight: 700; font-size: 0.95rem; line-height: 1.3; }
    .header-sub { color: #bfdbfe; font-size: 0.72rem; margin-top: 1px; }
    .header-actions { display: flex; align-items: center; gap: 0.25rem; }
    .icon-btn {
      width: 30px; height: 30px; border-radius: 7px; border: none;
      background: rgba(255,255,255,0.12); color: #fff; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: background 0.15s;
    }
    .icon-btn:hover { background: rgba(255,255,255,0.22); }

    /* Language dropdown */
    .lang-wrap { position: relative; }
    .lang-dropdown {
      position: absolute; top: calc(100% + 6px); right: 0;
      background: #fff; border-radius: 10px; overflow: hidden;
      box-shadow: 0 8px 28px rgba(0,0,0,0.18); min-width: 148px; z-index: 200;
      border: 1px solid #e5e7eb;
    }
    .lang-opt {
      display: flex; align-items: center; gap: 0.55rem;
      width: 100%; padding: 0.55rem 0.875rem; border: none; background: #fff;
      font-size: 0.82rem; color: #374151; cursor: pointer; transition: background 0.12s; text-align: left;
    }
    .lang-opt:hover { background: #eff6ff; }
    .lang-opt.active { background: #eff6ff; color: #1a56db; font-weight: 600; }
    .lang-opt svg { margin-left: auto; flex-shrink: 0; }

    /* ── Search ── */
    .search-section { padding: 0.75rem 1rem; border-bottom: 1px solid #f1f5f9; flex-shrink: 0; background: #fff; }
    .search-input-wrap { position: relative; }
    .search-icon { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); pointer-events: none; }
    .search-input {
      width: 100%; padding: 0.6rem 2.4rem 0.6rem 2.2rem;
      border: 1.5px solid #e5e7eb; border-radius: 10px; font-size: 0.82rem; color: #374151;
      outline: none; transition: border-color 0.18s; background: #f9fafb; box-sizing: border-box;
    }
    .search-input:focus { border-color: #1a56db; background: #fff; box-shadow: 0 0 0 3px rgba(26,86,219,0.1); }
    .search-clear {
      position: absolute; right: 0.6rem; top: 50%; transform: translateY(-50%);
      border: none; background: none; cursor: pointer; padding: 3px; display: flex; border-radius: 4px;
    }
    .search-clear:hover { background: #f1f5f9; }

    /* ── Page Help Section ── */
    .page-help-section { padding: 0.875rem 1rem 0; flex-shrink: 0; background: #fff; }
    .page-help-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem; }
    .page-label { font-size: 0.65rem; font-weight: 700; color: #1a56db; letter-spacing: 0.08em; text-transform: uppercase; }
    .page-select {
      font-size: 0.75rem; color: #374151; border: 1.5px solid #e5e7eb; border-radius: 7px;
      padding: 0.25rem 0.6rem; background: #fff; cursor: pointer; outline: none;
      transition: border-color 0.18s; font-weight: 500;
    }
    .page-select:focus { border-color: #1a56db; box-shadow: 0 0 0 3px rgba(26,86,219,0.1); }
    .faq-title { font-size: 0.975rem; font-weight: 700; color: #111827; margin-bottom: 0.3rem; }
    .faq-desc { font-size: 0.775rem; color: #6b7280; line-height: 1.5; margin-bottom: 0.65rem; }
    .faq-meta { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.75rem; }
    .meta-pill {
      display: inline-flex; align-items: center; gap: 0.35rem;
      font-size: 0.72rem; font-weight: 500; padding: 0.3rem 0.65rem;
      border-radius: 20px; border: 1.5px solid; cursor: pointer; transition: all 0.18s;
    }
    .count-pill { color: #1a56db; border-color: #bfdbfe; background: #eff6ff; cursor: default; }
    .search-pill { color: #374151; border-color: #e5e7eb; background: #f9fafb; }
    .search-pill:hover { background: #eff6ff; border-color: #bfdbfe; color: #1a56db; }
    .search-results-label {
      display: flex; align-items: center; gap: 0.35rem;
      font-size: 0.75rem; color: #6b7280; margin-bottom: 0.65rem;
    }

    /* ── FAQ Accordion ── */
    .faq-list { flex: 1; overflow-y: auto; border-top: 1px solid #f1f5f9; }
    .faq-list::-webkit-scrollbar { width: 4px; }
    .faq-list::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 2px; }

    .no-results { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; padding: 2rem 1rem; color: #9ca3af; font-size: 0.82rem; }

    .faq-item { border-bottom: 1px solid #f1f5f9; }
    .faq-item:last-child { border-bottom: none; }
    .faq-item.expanded { background: #fafbff; }

    .faq-question {
      width: 100%; display: flex; align-items: center; justify-content: space-between;
      padding: 0.875rem 1rem; border: none; background: transparent; cursor: pointer;
      text-align: left; gap: 0.75rem; transition: background 0.15s;
    }
    .faq-question:hover { background: #f8faff; }
    .question-text { font-size: 0.82rem; font-weight: 500; color: #1f2937; line-height: 1.4; flex: 1; }
    .faq-item.expanded .question-text { color: #1a56db; }
    .chevron { flex-shrink: 0; display: flex; align-items: center; transition: transform 0.22s ease; }
    .chevron.rotated { transform: rotate(180deg); }
    .chevron.rotated svg { stroke: #1a56db; }

    .faq-answer {
      max-height: 0; overflow: hidden;
      transition: max-height 0.32s cubic-bezier(0.4,0,0.2,1), padding 0.22s;
      padding: 0 1rem;
    }
    .faq-answer.open { max-height: 360px; padding: 0 1rem 1rem; }
    .answer-content {
      font-size: 0.79rem; color: #4b5563; line-height: 1.65;
      border-left: 3px solid #1a56db; padding-left: 0.75rem;
      background: #fff; border-radius: 0 8px 8px 0; padding: 0.6rem 0.75rem;
    }

    /* ── Footer ── */
    .panel-footer {
      padding: 0.45rem 1rem; background: #f9fafb; border-top: 1px solid #f1f5f9;
      flex-shrink: 0; font-size: 0.65rem; color: #9ca3af;
      display: flex; align-items: center; gap: 0.4rem;
    }
    .footer-dot { width: 6px; height: 6px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }

    /* ── Responsive ── */
    @media (max-width: 460px) {
      .help-fab { bottom: 16px; right: 16px; }
      .help-panel { bottom: 78px; right: 16px; width: calc(100vw - 32px); max-height: calc(100vh - 100px); }
    }
  `]
})
export class ChatbotComponent implements OnInit, OnDestroy {
  @ViewChild('searchRef') searchRef!: ElementRef;

  isOpen        = false;
  selectedLang  = 'en';
  selectedPage  = 'dashboard';
  currentPage   = 'dashboard';
  searchQuery   = '';
  openItems     = new Set<number>();
  showLangMenu  = false;
  showSearch    = false;

  private routerSub!: Subscription;

  get activeLang()  { return LANGS[this.selectedLang]; }
  get ui()          { return this.activeLang.ui; }
  get currentFaq()  { return this.activeLang.faq[this.selectedPage] ?? this.activeLang.faq['dashboard']; }
  get pageList()    { return PAGE_KEYS.map(k => ({ key: k, title: LANGS[this.selectedLang].faq[k].title, icon: LANGS[this.selectedLang].faq[k].icon })); }
  get langList()    { return Object.keys(LANGS).map(k => ({ key: k, name: LANGS[k].name, flag: LANGS[k].flag })); }

  get filteredItems(): QA[] {
    const items = this.currentFaq.items;
    if (!this.searchQuery.trim()) return items;
    const q = this.searchQuery.toLowerCase();
    return items.filter(qa => qa.question.toLowerCase().includes(q) || qa.answer.toLowerCase().includes(q));
  }

  constructor(private router: Router) {}

  ngOnInit() {
    this.detectPage(this.router.url);
    this.routerSub = this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        this.detectPage(e.urlAfterRedirects);
        this.isOpen = false;
        this.closeMenus();
      });
  }

  ngOnDestroy() { this.routerSub?.unsubscribe(); }

  private detectPage(url: string) {
    if      (url.includes('products'))  this.currentPage = 'products';
    else if (url.includes('orders'))    this.currentPage = 'orders';
    else if (url.includes('customers')) this.currentPage = 'customers';
    else if (url.includes('inventory')) this.currentPage = 'inventory';
    else                                this.currentPage = 'dashboard';
    this.selectedPage = this.currentPage;
    this.openItems.clear();
    this.searchQuery = '';
  }

  toggle() {
    this.isOpen = !this.isOpen;
    this.closeMenus();
    if (!this.isOpen) {
      this.openItems.clear();
      this.searchQuery = '';
    }
  }

  closeMenus() { this.showLangMenu = false; }

  onPageChange() { this.openItems.clear(); this.searchQuery = ''; }

  onSearch() { this.openItems.clear(); }

  clearSearch() { this.searchQuery = ''; this.openItems.clear(); }

  focusSearch() { setTimeout(() => this.searchRef?.nativeElement?.focus(), 50); }

  setLanguage(lang: string) {
    this.selectedLang = lang;
    this.showLangMenu = false;
    this.openItems.clear();
    this.searchQuery = '';
  }

  toggleItem(i: number) {
    if (this.openItems.has(i)) this.openItems.delete(i);
    else this.openItems.add(i);
  }

  formatAnswer(text: string): string {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }
}

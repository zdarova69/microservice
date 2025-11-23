import React, { useState, useEffect } from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';

function App() {
  const [products, setProducts] = useState([]);
  const [companyInfo, setCompanyInfo] = useState({});

  // Загрузка данных с бэкенда
  useEffect(() => {
    // Загружаем продукты
    fetch('/api/products')
      .then(response => response.json())
      .then(data => setProducts(data))
      .catch(error => console.error('Error loading products:', error));

    // Загружаем информацию о компании
    fetch('/api/info')
      .then(response => response.json())
      .then(data => setCompanyInfo(data))
      .catch(error => console.error('Error loading company info:', error));
  }, []);

  return (
    <div>
      {/* Навигация */}
      <nav className="bg-white shadow-lg fixed w-full top-0 z-50">
        <div className="container mx-auto px-6 py-3">
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold text-green-700">NURI KHUJAND</div>
            <div className="hidden md:flex space-x-8">
              <a href="#о нас" className="text-gray-700 hover:text-green-600">О нас</a>
              <a href="#продукция" className="text-gray-700 hover:text-green-600">Продукция</a>
              <a href="#контакты" className="text-gray-700 hover:text-green-600">Контакты</a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-20 bg-gradient-to-r from-green-600 to-green-800 text-white">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-5xl font-bold mb-6">NURI KHUJAND LLC</h1>
          <p className="text-xl mb-8">Оптовая торговля высококачественными продуктами сельского хозяйства</p>
          <a href="#продукция" className="bg-white text-green-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition duration-300">
            Смотреть продукцию
          </a>
        </div>
      </section>

      {/* About Section */}
      <section id="о нас" className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h3 className="text-4xl font-bold text-gray-800 mb-6">О компании</h3>
            <p className="text-lg text-gray-600 leading-relaxed mb-8">
              NURI KHUJAND LLC специализируется на оптовой торговле высококачественными продуктами сельского хозяйства. 
              Мы работаем напрямую с фермерами и обеспечиваем поставки свежих фруктов круглый год.
            </p>
            <div className="grid md:grid-cols-3 gap-8 mt-12">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="text-4xl font-bold text-green-600 mb-2">
                  {companyInfo.partners || "100+"}
                </div>
                <div className="text-gray-700">Партнеров</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="text-4xl font-bold text-green-600 mb-2">
                  {companyInfo.tons_per_month || "1000+"}
                </div>
                <div className="text-gray-700">Тонн в месяц</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="text-4xl font-bold text-green-600 mb-2">
                  {companyInfo.years_experience || "15+"}
                </div>
                <div className="text-gray-700">Лет опыта</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="продукция" className="py-20">
        <div className="container mx-auto px-6">
          <h3 className="text-4xl font-bold text-center text-gray-800 mb-12">Наша продукция</h3>
          <div className="grid md:grid-cols-3 gap-8">
            {products.map((product, index) => (
              <div key={index} className="group relative overflow-hidden rounded-lg shadow-lg cursor-pointer">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-80 object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-70 group-hover:opacity-90 transition-opacity"></div>
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <h4 className="text-2xl font-bold mb-2">{product.name}</h4>
                  <p className="text-gray-200">{product.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="контакты" className="py-20 bg-green-700 text-white">
        <div className="container mx-auto px-6">
          <h3 className="text-4xl font-bold text-center mb-12">Свяжитесь с нами</h3>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="flex flex-col items-center text-center">
              <Phone className="mb-4" size={40} />
              <h4 className="text-xl font-semibold mb-2">Телефон</h4>
              <p>+992 XX XXX XXXX</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <Mail className="mb-4" size={40} />
              <h4 className="text-xl font-semibold mb-2">Email</h4>
              <p>info@nurikhujand.tj</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <MapPin className="mb-4" size={40} />
              <h4 className="text-xl font-semibold mb-2">Адрес</h4>
              <p>Худжанд, Таджикистан</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="container mx-auto px-6 text-center">
          <p>&copy; 2024 NURI KHUJAND LLC. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
import { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, Leaf, TrendingUp, Users, ChevronDown } from 'lucide-react';

function App() {
  const [products, setProducts] = useState([]);
  const [companyInfo, setCompanyInfo] = useState({
    partners: '100+',
    tons_per_month: '1000+',
    experience: '15+',
  });
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch((err) => console.error('Error fetching products:', err));

    fetch('/api/info')
      .then((res) => res.json())
      .then((data) => setCompanyInfo(data))
      .catch((err) => console.error('Error fetching info:', err));

    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          scrolled ? 'bg-white shadow-lg' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <a href="#" className="flex items-center space-x-2">
              <Leaf
                className={`w-8 h-8 transition-colors ${
                  scrolled ? 'text-green-600' : 'text-white'
                }`}
              />
              <span
                className={`text-xl font-bold transition-colors ${
                  scrolled ? 'text-gray-800' : 'text-white'
                }`}
              >
                NURI KHUJAND
              </span>
            </a>
            <div className="hidden md:flex space-x-8">
              {[
                { href: '#about', label: 'О нас' },
                { href: '#products', label: 'Продукция' },
                { href: '#contact', label: 'Контакты' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`transition-colors hover:text-green-400 ${
                    scrolled ? 'text-gray-600' : 'text-white'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              'url(https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920)',
          }}
        >
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
            NURI KHUJAND LLC
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-200">
            Оптовая торговля высококачественными продуктами сельского хозяйства из Таджикистана
          </p>
          <a
            href="#products"
            className="inline-block bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-lg text-lg transition-all hover:scale-105"
          >
            Смотреть продукцию
          </a>
        </div>
        <a
          href="#about"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white animate-bounce"
        >
          <ChevronDown className="w-8 h-8" />
        </a>
      </section>

      {/* About */}
      <section id="about" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">О компании</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              NURI KHUJAND LLC — ведущий поставщик высококачественных сельскохозяйственных
              продуктов из Таджикистана. Мы работаем напрямую с фермерами, обеспечивая свежесть
              и качество каждой поставки.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
              <Users className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <div className="text-4xl font-bold text-gray-800 mb-2">
                {companyInfo.partners}
              </div>
              <div className="text-gray-500">Партнёров</div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
              <TrendingUp className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <div className="text-4xl font-bold text-gray-800 mb-2">
                {companyInfo.tons_per_month}
              </div>
              <div className="text-gray-500">Тонн в месяц</div>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
              <Leaf className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <div className="text-4xl font-bold text-gray-800 mb-2">
                {companyInfo.experience}
              </div>
              <div className="text-gray-500">Лет опыта</div>
            </div>
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="products" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Наша продукция</h2>
            <p className="text-lg text-gray-600">
              Широкий ассортимент свежих фруктов и овощей от фермеров Таджикистана
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <div
                key={product.id}
                className="group bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <h3 className="absolute bottom-4 left-4 text-2xl font-bold text-white">
                    {product.name}
                  </h3>
                </div>
                <div className="p-6">
                  <p className="text-gray-600 mb-4">{product.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-green-600 font-semibold text-lg">
                      {product.price}
                    </span>
                    <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors text-sm">
                      Подробнее
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20 bg-green-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white text-center mb-16">Контакты</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center text-white">
              <Phone className="w-10 h-10 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Телефон</h3>
              <p className="text-green-100">+992 92 777 77 77</p>
            </div>
            <div className="text-center text-white">
              <Mail className="w-10 h-10 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Email</h3>
              <p className="text-green-100">info@nurikhujand.tj</p>
            </div>
            <div className="text-center text-white">
              <MapPin className="w-10 h-10 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Адрес</h3>
              <p className="text-green-100">г. Худжанд, Таджикистан</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-400">
          <p>&copy; 2024 NURI KHUJAND LLC. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;

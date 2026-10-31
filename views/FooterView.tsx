// Footer View - MVVM Architecture
export default function FooterView() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-left">
            <p>©2025 jala University</p>
            <p>Publicado em 26 de abril de 2020</p>
          </div>
          <div className="footer-center">
            <div className="social-icons">
              <i className="fab fa-facebook-f"></i>
              <i className="fab fa-instagram"></i>
              <i className="fab fa-whatsapp"></i>
            </div>
            <div className="social-stats">
              <span>289</span>
              <span>152 mil</span>
              <span>77</span>
            </div>
          </div>
          <div className="footer-right">
            <p>Fale com nosso time</p>
          </div>
        </div>
      </div>
    </footer>
  );
}


import React from 'react';

const AboutUs = () => {
  return (
    <div className="page-container">
      <div className="about-section" style={{ 
        padding: '3rem 0', 
        background: 'white' 
      }}>
        <div className="container">
          <div className="about-content" style={{ 
            maxWidth: '900px', 
            margin: '0 auto' 
          }}>
            <h2 style={{ 
              color: '#007bff', 
              fontSize: '2.5rem', 
              marginBottom: '1rem',
              textAlign: 'center'
            }}>
              About Hog-Tie
            </h2>
            
            <h3 className="subtitle" style={{ 
              color: '#666', 
              marginBottom: '2rem', 
              fontSize: '1.2rem',
              textAlign: 'center'
            }}>
              by ROTS INTEGRATED PVT. LTD.
            </h3>
            
            <div className="about-text">
              {/* Featured Quote */}
              <div className="featured-quote" style={{
                fontSize: '1.3rem',
                fontStyle: 'italic',
                color: '#555',
                textAlign: 'center',
                borderLeft: '4px solid #007bff',
                borderRight: '4px solid #007bff',
                padding: '2rem',
                marginBottom: '2.5rem',
                background: '#f8f9fa',
                borderRadius: '8px',
                lineHeight: '1.6'
              }}>
                <p style={{ margin: 0 }}>
                  "Gifting is an Art. A tradition that tells stories of relationships defined and bonds strengthened. 
                  It is not merely an expression of gratitude, but also shows how much you value and prioritise the recipient."
                </p>
              </div>

              {/* Main Content */}
              <div style={{
                background: 'white',
                padding: '2rem',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                marginBottom: '2rem'
              }}>
                <p style={{ 
                  fontSize: '1.1rem', 
                  lineHeight: '1.8', 
                  color: '#444',
                  marginBottom: '1.5rem'
                }}>
                  <strong>Hog-Tie</strong> takes immense pride in carefully handpicking and beautifully curating corporate gifts 
                  and promotional products, including customised <strong style={{ color: '#28a745' }}>Chocolates & Cakes</strong> and branded gifts, 
                  both classic and modern.
                </p>

                <p style={{ 
                  fontSize: '1.1rem', 
                  lineHeight: '1.8', 
                  color: '#444',
                  marginBottom: '1.5rem'
                }}>
                  While some believe that gifts need to have an emotional connection, there are others who are convinced 
                  that gifts need to be materialistic and practical. <strong>Hog-Tie</strong> has expertise in being able to cater to 
                  a diverse selection, be it symbolic, stylish, inspiring, traditional or trendsetting.
                </p>

                <p style={{ 
                  fontSize: '1.1rem', 
                  lineHeight: '1.8', 
                  color: '#444'
                }}>
                  Whether you're looking for a heartfelt token of appreciation or a practical corporate gift that makes 
                  a lasting impression, our curated collection ensures you find the perfect expression for every occasion 
                  and every relationship.
                </p>
              </div>

              {/* Stats Section */}
              <div className="stats-section" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '2rem',
                marginTop: '2rem',
                padding: '2rem 0'
              }}>
                <div className="stat" style={{ textAlign: 'center' }}>
                  <h3 style={{ 
                    color: '#007bff', 
                    fontSize: '2.2rem', 
                    marginBottom: '0.5rem',
                    fontWeight: 'bold'
                  }}>
                    2+
                  </h3>
                  <p style={{ color: '#666', fontSize: '1rem' }}>Years of Excellence</p>
                </div>
                
                <div className="stat" style={{ textAlign: 'center' }}>
                  <h3 style={{ 
                    color: '#28a745', 
                    fontSize: '2.2rem', 
                    marginBottom: '0.5rem',
                    fontWeight: 'bold'
                  }}>
                    1000+
                  </h3>
                  <p style={{ color: '#666', fontSize: '1rem' }}>Happy Customers</p>
                </div>
                
                <div className="stat" style={{ textAlign: 'center' }}>
                  <h3 style={{ 
                    color: '#ffc107', 
                    fontSize: '2.2rem', 
                    marginBottom: '0.5rem',
                    fontWeight: 'bold'
                  }}>
                    50+
                  </h3>
                  <p style={{ color: '#666', fontSize: '1rem' }}>Unique Designs</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
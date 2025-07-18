const fs = require('fs');
const path = require('path');

// Test reading the template
function testTemplate() {
  try {
    const templatePath = path.join(__dirname, 'src', 'mailTemplates', 'paymentConfirmation.html');
    console.log('Template path:', templatePath);
    
    if (fs.existsSync(templatePath)) {
      const template = fs.readFileSync(templatePath, 'utf8');
      console.log('✅ Template file found and read successfully');
      console.log('Template length:', template.length, 'characters');
      
      // Test variable replacement
      const testVariables = {
        userName: 'John Doe',
        eventTitle: 'Test Event',
        eventDate: '2024-01-15',
        eventTime: '2:00 PM',
        eventLocation: 'Test Location',
        paymentId: 'TEST123',
        amount: '500',
        currency: 'INR',
        paymentDate: '2024-01-15'
      };
      
      let processedTemplate = template;
      Object.entries(testVariables).forEach(([key, value]) => {
        const placeholder = `{{${key}}}`;
        processedTemplate = processedTemplate.replace(new RegExp(placeholder, 'g'), value);
      });
      
      console.log('✅ Template processed successfully');
      console.log('Processed template length:', processedTemplate.length, 'characters');
      
      // Check if all variables were replaced
      const remainingPlaceholders = processedTemplate.match(/\{\{[^}]+\}\}/g);
      if (remainingPlaceholders) {
        console.log('⚠️  Remaining placeholders:', remainingPlaceholders);
      } else {
        console.log('✅ All placeholders replaced successfully');
      }
      
      // Save processed template for inspection
      fs.writeFileSync('test_processed_template.html', processedTemplate);
      console.log('✅ Processed template saved to test_processed_template.html');
      
    } else {
      console.error('❌ Template file not found at:', templatePath);
    }
  } catch (error) {
    console.error('❌ Error testing template:', error);
  }
}

testTemplate(); 
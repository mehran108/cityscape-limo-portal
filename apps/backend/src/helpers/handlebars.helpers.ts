import * as Handlebars from 'handlebars';

Handlebars.registerHelper('formatDate', function(date: Date) {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
});

export default Handlebars; 
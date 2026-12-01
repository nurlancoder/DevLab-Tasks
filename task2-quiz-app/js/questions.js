/**
 * Question bank.
 * `answer` is the index of the correct option. Options are shuffled at runtime,
 * so authoring order does not matter.
 * Loaded as a classic script (works from file:// without a server).
 */
const CATEGORIES = {
  html: { label: 'HTML', color: '#f97316' },
  css: { label: 'CSS', color: '#3b82f6' },
  javascript: { label: 'JavaScript', color: '#eab308' },
}

const QUESTIONS = [
  // ---------------------------------------------------------------- HTML
  {
    category: 'html',
    question: 'What does HTML stand for?',
    options: ['HyperText Markup Language', 'Home Tool Markup Language', 'Hyperlinks and Text Markup Language', 'HyperTool Modern Language'],
    answer: 0,
    explanation: 'HTML is the standard markup language for documents designed to be displayed in a browser.',
  },
  {
    category: 'html',
    question: 'Which element creates a hyperlink?',
    options: ['<a>', '<link>', '<href>', '<url>'],
    answer: 0,
    explanation: '<a> (anchor) creates links. <link> connects external resources such as stylesheets.',
  },
  {
    category: 'html',
    question: 'Which attribute provides alternative text for an image?',
    options: ['alt', 'title', 'src', 'caption'],
    answer: 0,
    explanation: 'alt is read by screen readers and shown when the image fails to load.',
  },
  {
    category: 'html',
    question: 'Which element is used to embed video in HTML5?',
    options: ['<video>', '<media>', '<movie>', '<embed-video>'],
    answer: 0,
    explanation: 'HTML5 introduced the native <video> element with built-in controls.',
  },
  {
    category: 'html',
    question: 'Which element represents the dominant content of the <body>?',
    options: ['<main>', '<section>', '<article>', '<content>'],
    answer: 0,
    explanation: '<main> should appear once per page and contain its primary content.',
  },
  {
    category: 'html',
    question: 'Which input type shows a native date picker?',
    options: ['type="date"', 'type="calendar"', 'type="datetime-picker"', 'type="day"'],
    answer: 0,
    explanation: '<input type="date"> renders the browser’s built-in date picker.',
  },
  {
    category: 'html',
    question: 'What is the correct place for the <title> element?',
    options: ['Inside <head>', 'Inside <body>', 'Inside <header>', 'Before <html>'],
    answer: 0,
    explanation: '<title> is metadata, so it belongs inside <head>.',
  },
  {
    category: 'html',
    question: 'Which element groups related controls inside a form?',
    options: ['<fieldset>', '<group>', '<formset>', '<section>'],
    answer: 0,
    explanation: '<fieldset> (with a <legend>) groups related inputs for better accessibility.',
  },
  {
    category: 'html',
    question: 'Which attribute makes an input mandatory?',
    options: ['required', 'mandatory', 'validate', 'needed'],
    answer: 0,
    explanation: 'The boolean required attribute blocks form submission until the field is filled.',
  },
  {
    category: 'html',
    question: 'What does the <!DOCTYPE html> declaration do?',
    options: ['Enables standards mode', 'Imports HTML5 features', 'Defines the character set', 'Links the stylesheet'],
    answer: 0,
    explanation: 'It tells the browser to render the page in standards mode instead of quirks mode.',
  },

  // ---------------------------------------------------------------- CSS
  {
    category: 'css',
    question: 'What does CSS stand for?',
    options: ['Cascading Style Sheets', 'Colorful Style Sheets', 'Creative Style Syntax', 'Computer Style Sheets'],
    answer: 0,
    explanation: '“Cascading” refers to how multiple rules are combined by specificity and order.',
  },
  {
    category: 'css',
    question: 'Which property changes the text colour?',
    options: ['color', 'font-color', 'text-color', 'foreground'],
    answer: 0,
    explanation: 'color sets the foreground colour of text; there is no font-color property.',
  },
  {
    category: 'css',
    question: 'Which value of display creates a flex container?',
    options: ['flex', 'flexbox', 'inline-block', 'grid-flex'],
    answer: 0,
    explanation: 'display: flex turns the element into a flex container.',
  },
  {
    category: 'css',
    question: 'Which selector has the highest specificity?',
    options: ['#header', '.header', 'header', '*'],
    answer: 0,
    explanation: 'ID selectors outweigh classes, which outweigh element selectors.',
  },
  {
    category: 'css',
    question: 'Which feature is used to apply styles at specific screen widths?',
    options: ['Media queries', 'Viewport units', 'Pseudo-classes', 'Keyframes'],
    answer: 0,
    explanation: '@media rules apply styles conditionally — the foundation of responsive design.',
  },
  {
    category: 'css',
    question: 'What does box-sizing: border-box do?',
    options: [
      'Includes padding and border in the element’s width',
      'Adds a border to every box',
      'Removes the margin',
      'Makes the element a block',
    ],
    answer: 0,
    explanation: 'With border-box, width and height include padding and border, simplifying layouts.',
  },
  {
    category: 'css',
    question: 'How do you define a custom property (CSS variable)?',
    options: ['--main-color: #333;', '$main-color: #333;', 'var-main-color: #333;', '@main-color: #333;'],
    answer: 0,
    explanation: 'Custom properties start with two dashes and are read with var(--main-color).',
  },
  {
    category: 'css',
    question: 'Which position value keeps an element fixed while scrolling within its container?',
    options: ['sticky', 'relative', 'static', 'absolute'],
    answer: 0,
    explanation: 'position: sticky toggles between relative and fixed based on scroll position.',
  },
  {
    category: 'css',
    question: 'Which unit is relative to the root element’s font size?',
    options: ['rem', 'em', 'px', 'vh'],
    answer: 0,
    explanation: 'rem = root em. em is relative to the parent element’s font size.',
  },
  {
    category: 'css',
    question: 'How do you link an external stylesheet?',
    options: ['<link rel="stylesheet" href="style.css">', '<style src="style.css">', '<css href="style.css">', '<script href="style.css">'],
    answer: 0,
    explanation: 'External stylesheets are loaded with a <link> element inside <head>.',
  },

  // ---------------------------------------------------------------- JavaScript
  {
    category: 'javascript',
    question: 'Which keyword declares a block-scoped variable that cannot be reassigned?',
    options: ['const', 'let', 'var', 'static'],
    answer: 0,
    explanation: 'const creates a block-scoped binding that cannot be reassigned (objects can still mutate).',
  },
  {
    category: 'javascript',
    question: 'What is the DOM?',
    options: ['Document Object Model', 'Data Object Model', 'Display Object Management', 'Document Orientation Model'],
    answer: 0,
    explanation: 'The DOM is a tree representation of the page that JavaScript can read and modify.',
  },
  {
    category: 'javascript',
    question: 'Which method adds an element to the end of an array?',
    options: ['push()', 'pop()', 'shift()', 'unshift()'],
    answer: 0,
    explanation: 'push() appends; unshift() prepends; pop() and shift() remove.',
  },
  {
    category: 'javascript',
    question: 'What does typeof null return?',
    options: ['"object"', '"null"', '"undefined"', '"number"'],
    answer: 0,
    explanation: 'A long-standing quirk of the language: typeof null === "object".',
  },
  {
    category: 'javascript',
    question: 'What is the result of 0.1 + 0.2 === 0.3?',
    options: ['false', 'true', 'TypeError', 'NaN'],
    answer: 0,
    explanation: 'Floating-point rounding makes 0.1 + 0.2 equal 0.30000000000000004.',
  },
  {
    category: 'javascript',
    question: 'Which operator checks equality without type coercion?',
    options: ['===', '==', '=', '!='],
    answer: 0,
    explanation: '=== compares both value and type; == coerces types first.',
  },
  {
    category: 'javascript',
    question: 'Which array method returns a new array with transformed items?',
    options: ['map()', 'forEach()', 'filter()', 'find()'],
    answer: 0,
    explanation: 'map() returns a new array; forEach() returns undefined.',
  },
  {
    category: 'javascript',
    question: 'How do you write a single-line comment?',
    options: ['// comment', '<!-- comment -->', '# comment', "' comment"],
    answer: 0,
    explanation: 'Single-line comments start with //, multi-line comments use /* */.',
  },
  {
    category: 'javascript',
    question: 'What does Promise.all() do if one promise rejects?',
    options: ['Rejects immediately', 'Ignores the rejection', 'Retries the promise', 'Resolves with undefined'],
    answer: 0,
    explanation: 'Promise.all() fails fast. Use Promise.allSettled() to wait for every result.',
  },
  {
    category: 'javascript',
    question: 'Which method converts a JSON string into an object?',
    options: ['JSON.parse()', 'JSON.stringify()', 'JSON.toObject()', 'Object.fromJSON()'],
    answer: 0,
    explanation: 'JSON.parse() reads JSON text; JSON.stringify() does the opposite.',
  },
]

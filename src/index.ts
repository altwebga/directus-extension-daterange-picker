import InterfaceComponent from './interface.vue';

export default {
  id: 'daterange-picker',
  name: 'Date Range Picker',
  icon: 'date_range',
  description: 'Select a start and end date by clicking and dragging over a calendar',
  component: InterfaceComponent,
  types: ['json'],
  group: 'selection',
  options: [
    {
      field: 'showMonths',
      name: 'Months Shown',
      type: 'integer',
      meta: {
        interface: 'select-dropdown',
        width: 'half',
        options: {
          choices: [
            { text: '1 month', value: 1 },
            { text: '2 months', value: 2 },
          ],
        },
      },
      schema: { default_value: 2 },
    },
    {
      field: 'includeTime',
      name: 'Include Time',
      type: 'boolean',
      meta: {
        interface: 'boolean',
        width: 'half',
        options: { label: 'Show time picker' },
      },
      schema: { default_value: false },
    },
    {
      field: 'format',
      name: 'Format',
      type: 'string',
      meta: {
        interface: 'select-dropdown',
        width: 'half',
        options: {
          choices: [
            { text: 'Long', value: 'long' },
            { text: 'Short', value: 'short' },
          ],
          allowOther: true,
        },
        note: 'Use "long", "short", or a custom pattern like dd.MM.yyyy, yyyy-MM-dd, HH:mm:ss.',
      },
      schema: { default_value: 'long' },
    },
    {
      field: 'includeSeconds',
      name: 'Include Seconds',
      type: 'boolean',
      meta: {
        interface: 'boolean',
        width: 'half',
      },
      schema: { default_value: false },
    },
    {
      field: 'use24',
      name: 'Use 24-Hour Format',
      type: 'boolean',
      meta: {
        interface: 'boolean',
        width: 'half',
      },
      schema: { default_value: true },
    },
    {
      field: 'inline',
      name: 'Display Mode',
      type: 'boolean',
      meta: {
        interface: 'boolean',
        width: 'half',
        options: { label: 'Always show calendar (inline)' },
      },
      schema: { default_value: false },
    },
    {
      field: 'minDate',
      name: 'Min Date',
      type: 'string',
      meta: {
        interface: 'input',
        width: 'half',
        options: { placeholder: 'e.g. 2024-01-01 or today' },
        note: 'Earliest selectable date. Use "today" for current date.',
      },
    },
    {
      field: 'maxDate',
      name: 'Max Date',
      type: 'string',
      meta: {
        interface: 'input',
        width: 'half',
        options: { placeholder: 'e.g. 2025-12-31' },
        note: 'Latest selectable date.',
      },
    },
  ],
};

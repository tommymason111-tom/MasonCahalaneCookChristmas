import globals from 'globals';
export default [{ files: ['**/*.js'], languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.browser, ...globals.node, XRRigidTransform: 'readonly' } }, rules: { 'no-undef': 'error' } }];

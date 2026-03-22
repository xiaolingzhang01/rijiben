import { AppRegistry } from 'react-native';
import App from './App';

AppRegistry.registerComponent('mindflow', () => App);

// Web支持
if (typeof document !== 'undefined') {
  const rootTag = document.getElementById('root') || document.getElementById('app');
  AppRegistry.runApplication('mindflow', { rootTag });
}
import { render } from 'preact';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/fraunces';
import './styles.css';
import { App } from './App';

render(<App />, document.getElementById('app')!);

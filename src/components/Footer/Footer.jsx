import { LINKS, EMAIL } from '../../data/site';
import styles from './Footer.module.css';

const Footer = () => (
  <footer className={styles.footer}>
    <div className={`container ${styles.inner}`}>
      <p className={styles.sig}>
        <span className={styles.name}>Md Ehtasham Nabi</span>
        <span className={styles.role}>AI · Computer Vision · Physical AI</span>
      </p>
      <ul className={styles.links}>
        <li><a href={LINKS.github} target="_blank" rel="noreferrer">GitHub</a></li>
        <li><a href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
        <li><a href={LINKS.huggingface} target="_blank" rel="noreferrer">Hugging Face</a></li>
        <li><a href={`mailto:${EMAIL}`}>Email</a></li>
        <li><a href="#top">Back to top ↑</a></li>
      </ul>
      <p className={styles.copy}>© {new Date().getFullYear()} Md Ehtasham Nabi. Built with React.</p>
    </div>
  </footer>
);

export default Footer;

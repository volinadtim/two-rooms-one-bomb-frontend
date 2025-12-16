import React, { useState } from 'react';
import styles from './CopyLink.module.scss';

function CopyLink({ textToCopy }) {
  const [copySuccess, setCopySuccess] = useState('');

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopySuccess('Copied!');
      // Reset copySuccess message after 2 seconds
      setTimeout(() => setCopySuccess(''), 2000);
    } catch (err) {
      setCopySuccess('Failed to copy!');
      setTimeout(() => setCopySuccess(''), 2000);
    }
  };

  return (
    <div
      onClick={copyToClipboard}
      className={styles.copy}
    >
      {copySuccess ? <span>{copySuccess}</span> : <span>{ textToCopy }</span>}
    </div>
  );
}

export default CopyLink;

import React, { memo } from 'react';

function LetterSentence({ sentence, block }) {
  return (
    <span
      className="letter-sentence"
      data-sentence-id={sentence.id}
      data-block-id={block.id}
    >
      {sentence.tokens.map((token) => {
        const trailingSpace = token.index < block.tokens.length - 1 ? ' ' : '';
        if (!token.isWord) {
          return (
            <React.Fragment key={`${block.id}-t${token.index}`}>
              <span className="letter-token">{token.raw}</span>
              {trailingSpace}
            </React.Fragment>
          );
        }
        return (
          <React.Fragment key={`${block.id}-t${token.index}`}>
            <span
              className={`letter-word${token.accent ? ' letter-word--accent' : ''}`}
              data-word-id={token.id}
              data-word-ordinal={token.ordinal}
              data-sentence-id={sentence.id}
              data-block-id={block.id}
            >
              {token.raw}
            </span>
            {trailingSpace}
          </React.Fragment>
        );
      })}
    </span>
  );
}

export const LetterText = memo(function LetterText({ block }) {
  const classes = ['letter-block', `block--${block.style}`];
  if (block.accentPhrases?.length) classes.push('has-accent');
  if (block.mood) classes.push(`mood--${block.mood}`);

  return (
    <p
      className={classes.join(' ')}
      data-block-id={block.id}
      data-mood={block.mood}
    >
      {block.sentences.map((sentence) => (
        <LetterSentence
          key={sentence.id}
          sentence={sentence}
          block={block}
        />
      ))}
    </p>
  );
});

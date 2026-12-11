import NisselueSvg from 'public/nisselue.svg';
import JulelysSvg from 'public/julelys.svg';

export const XmasLogo = () => (
  <div>
    Kelvin
    <div
      style={{
        position: 'absolute',
        top: '0.3rem',
        left: '0.6rem',
        width: '1.7rem',
        height: '1.7rem',
        transform: 'rotate(-45deg)',
        backgroundImage: `url(${NisselueSvg.src})`,
        backgroundSize: 'contain',
        backgroundRepeat: 'no-repeat',
      }}
    />
  </div>
);

export const XMasSpacer = () => (
  <div
    aria-hidden="true"
    style={{
      flexGrow: 1,
      alignSelf: 'stretch',
      backgroundImage: `url(${JulelysSvg.src})`,
      backgroundRepeat: 'repeat-x',
      backgroundPositionY: '-3px',
      opacity: 0.85,
    }}
  />
);

import { loaderStyles } from "../../dummyStyles";

const Loader = ({ variant = "container", text = "", className = "" }) => {
  const spinner = (
    <div className={loaderStyles.wrapper}>
      <span className={loaderStyles.spinner} />
      {text && <p className={loaderStyles.text}>{text}</p>}
    </div>
  );

  const wrappers = {
    fullPage: loaderStyles.fullPage,
    container: loaderStyles.container,
    inline: loaderStyles.inline,
  };

  return (
    <div className={`${wrappers[variant] || wrappers.container} ${className}`}>
      {spinner}
    </div>
  );
};

export default Loader;
import { Children, cloneElement, isValidElement } from 'react';

// Cada palavra é um elemento: o texto entra palavra por palavra e o Nib pula em cima delas.
function Words({ children }) {
  return Children.map(children, (child, index) => {
    if (typeof child === 'string') return child.split(/(\s+)/).map((part, i) => part.trim() ? <span className="motion-word" key={index + '-' + i}>{part}</span> : part);
    if (isValidElement(child) && child.props.children !== undefined) return cloneElement(child, {}, <Words>{child.props.children}</Words>);
    return child;
  });
}
export function AnimatedHeading({ as: Tag = 'h2', children, ...props }) { return <Tag {...props}><Words>{children}</Words></Tag>; }

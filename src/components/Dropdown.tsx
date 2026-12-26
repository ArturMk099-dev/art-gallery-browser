import { useId, useEffect, useState, useRef } from "react";
import type { KeyboardEvent } from "react";

export interface DropdownOption {
  value: string;
  label: string;
}
interface DropdownProps {
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (nextValue: string) => void;
  disabled?: boolean;
}

export default function Dropdown(props: DropdownProps) {
  const dropdownId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedOption = props.options.find(
    (option) => option.value === props.value,
  );
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" || event.key === "Tab") {
      setIsOpen(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (isOpen === false) {
        openDropdown();
        return;
      }
      setActiveIndex((previous) =>
        Math.min(previous + 1, props.options.length - 1),
      );
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (isOpen === false) {
        openDropdown();
        return;
      }
      setActiveIndex((previous) => Math.max(previous - 1, 0));
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (isOpen === false) {
        openDropdown();
        return;
      }
      const activeOption = props.options[activeIndex];
      if (activeOption !== undefined) {
        selectOption(activeOption.value);
        return;
      }
    }
  }
  function openDropdown() {
    if (props.disabled === true || props.options.length === 0) return;
    const selectedIndex = props.options.findIndex(
      (option) => option.value === props.value,
    );
    setActiveIndex(selectedIndex === -1 ? 0 : selectedIndex);
    setIsOpen(true);
  }
  function toggleDropdown() {
    if (isOpen === true) {
      setIsOpen(false);
    } else {
      openDropdown();
    }
  }
  function selectOption(nextValue: string) {
    props.onChange(nextValue);
    setIsOpen(false);
    buttonRef.current?.focus();
  }
  useEffect(() => {
    if (isOpen === false) return;
    function handlePointerDown(event: PointerEvent) {
      const container = containerRef.current;
      if (container === null || !(event.target instanceof Node)) return;
      if (!container.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);
  useEffect(() => {
    if (isOpen === false) return;
    const activeElement = document.getElementById(
      dropdownId + "-option-" + activeIndex,
    );
    activeElement?.scrollIntoView({ block: "nearest" });
  }, [isOpen, activeIndex, dropdownId]);
  useEffect(() => {
    setIsOpen(false);
  }, [props.value, props.disabled, props.options.length]);
  return (
    <div className="dropdown" ref={containerRef}>
      <span className="dropdown-label" id={dropdownId + "-label"}>
        {props.label}
      </span>
      <button
        type="button"
        className="dropdown-trigger"
        disabled={props.disabled}
        onClick={toggleDropdown}
        aria-expanded={isOpen}
        ref={buttonRef}
        onKeyDown={handleKeyDown}
        aria-labelledby={dropdownId + "-label"}
        role="combobox"
        aria-controls={isOpen === true ? dropdownId + "-listbox" : undefined}
        aria-activedescendant={
          isOpen === true && props.options[activeIndex] !== undefined
            ? dropdownId + "-option-" + activeIndex
            : undefined
        }
      >
        {selectedOption?.label ?? "Select an option"}
      </button>
      {isOpen && (
        <ul
          className="dropdown-options"
          role="listbox"
          id={dropdownId + "-listbox"}
          aria-labelledby={dropdownId + "-label"}
        >
          {props.options.map((option, index) => (
            <li
              key={option.value}
              className={
                index === activeIndex
                  ? "dropdown-option is-active"
                  : "dropdown-option"
              }
              role="option"
              onClick={() => selectOption(option.value)}
              onMouseMove={() => setActiveIndex(index)}
              aria-selected={option.value === props.value}
              id={dropdownId + "-option-" + index}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

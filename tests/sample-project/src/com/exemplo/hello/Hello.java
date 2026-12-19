package com.exemplo.hello;

import com.google.appinventor.components.annotations.DesignerComponent;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.annotations.SimpleFunction;

@DesignerComponent(
	versionName = "1.0",
	description = "Sample extension used by the FastAIX FAST-CLI canary.",
	iconName = "icon.png"
)
public class Hello extends AndroidNonvisibleComponent {

	public Hello(ComponentContainer container) {
		super(container.$form());
	}

	@SimpleFunction("Returns sum of two integer numbers.")
	public int SumNumber(int firstNumber, int secondNumber) {
		return firstNumber + secondNumber;
	}
}

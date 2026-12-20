package com.fast.deviceutils;

import android.app.Activity;
import android.content.Context;
import android.content.ClipboardManager;
import android.content.ClipData;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Vibrator;
import android.content.Intent;
import android.content.IntentFilter;
import com.google.appinventor.components.annotations.Component;
import com.google.appinventor.components.annotations.Function;
import com.google.appinventor.components.annotations.Event;
import com.google.appinventor.components.annotations.Property;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.EventDispatcher;
import com.fast.deviceutils.helpers.FormatHelper;

@Component(
    version = 1,
    versionName = "1.0",
    description = "Hardware and system utility extension for battery status, device model, SDK level, vibration, and clipboard.",
    iconName = "icon.png"
)
public class DeviceUtils extends AndroidNonvisibleComponent {

    private final Context context;

    public DeviceUtils(ComponentContainer container) {
        super(container.$form());
        this.context = container.$context();
    }

    @Function("Vibrates the phone for specified milliseconds.")
    public void Vibrate(int milliseconds) {
        try {
            Vibrator v = (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null && v.hasVibrator()) v.vibrate(milliseconds);
        } catch (Exception e) { e.printStackTrace(); }
    }

    @Function("Copies text to clipboard.")
    public void CopyToClipboard(String text) {
        ClipboardManager cm = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Copied", FormatHelper.clean(text)));
    }

    @Function("Gets text from clipboard.")
    public String GetClipboardText() {
        ClipboardManager cm = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm != null && cm.hasPrimaryClip() && cm.getPrimaryClip().getItemCount() > 0) {
            CharSequence txt = cm.getPrimaryClip().getItemAt(0).getText();
            return txt != null ? txt.toString() : "";
        }
        return "";
    }

    @Property("Returns battery percentage (0-100).")
    public int BatteryLevel() {
        IntentFilter ifilter = new IntentFilter(Intent.ACTION_BATTERY_CHANGED);
        Intent s = context.registerReceiver(null, ifilter);
        if (s != null) {
            int l = s.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
            int sc = s.getIntExtra(BatteryManager.EXTRA_SCALE, -1);
            return (int) ((l / (float) sc) * 100);
        }
        return -1;
    }

    @Property("Returns device model.")
    public String DeviceModel() { return Build.MODEL; }

    @Property("Returns Android SDK level integer.")
    public int ApiLevel() { return Build.VERSION.SDK_INT; }

    @Event("Fired when battery level changes.")
    public void OnBatteryLow(int level) { EventDispatcher.dispatchEvent(this, "OnBatteryLow", level); }
}

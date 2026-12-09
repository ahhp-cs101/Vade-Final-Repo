package com.vade.clinicalreader;

import android.content.Context;
import android.util.AttributeSet;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import com.getcapacitor.CapacitorWebView;

/**
 * Preserves Chromium WebView's full native InputConnection (enabling Gboard autosuggestions,
 * autocorrect, glide typing, and voice dictation) while suppressing Android's fullscreen
 * extract editor in landscape so Vade's inline Markdown tools and context stay visible.
 */
public class VadeWebView extends CapacitorWebView {

    public VadeWebView(Context context, AttributeSet attrs) {
        super(context, attrs);
    }

    @Override
    public InputConnection onCreateInputConnection(EditorInfo outAttrs) {
        InputConnection connection = super.onCreateInputConnection(outAttrs);
        if (outAttrs != null) {
            outAttrs.imeOptions |= EditorInfo.IME_FLAG_NO_EXTRACT_UI;
        }
        return connection;
    }
}

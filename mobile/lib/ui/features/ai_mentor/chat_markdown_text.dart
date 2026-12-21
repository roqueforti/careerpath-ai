import 'package:material_ui/material_ui.dart';

import '../../../core/theme/app_theme.dart';

/// Lightweight Markdown renderer for Kori chat bubbles (**bold**, *italic*, `code`, lists, headings).
class ChatMarkdownText extends StatelessWidget {
  const ChatMarkdownText({
    super.key,
    required this.content,
    required this.baseStyle,
    this.isUser = false,
  });

  final String content;
  final TextStyle baseStyle;
  final bool isUser;

  static final _inlinePattern = RegExp(
    r'(\*\*[^*\n]+?\*\*|__[^_\n]+?__|`[^`\n]+?`|\[[^\]\n]+\]\((?:https?:\/\/|\/)[^\s)]+\)|\*[^*\s][^*\n]*?\*|(?:^|(?<=\s))_[^_\s][^_\n]*?_(?=$|[\s.,!?;:)]))',
  );

  List<InlineSpan> _parseInline(String text, TextStyle style) {
    final spans = <InlineSpan>[];
    var cursor = 0;

    for (final match in _inlinePattern.allMatches(text)) {
      if (match.start > cursor) {
        spans.add(TextSpan(text: text.substring(cursor, match.start), style: style));
      }
      final token = match.group(0)!;
      if ((token.startsWith('**') && token.endsWith('**')) ||
          (token.startsWith('__') && token.endsWith('__'))) {
        final inner = token.substring(2, token.length - 2);
        spans.addAll(
          _parseInline(
            inner,
            style.copyWith(fontWeight: FontWeight.w700, color: Colors.white),
          ),
        );
      } else if (token.startsWith('`') && token.endsWith('`')) {
        spans.add(
          TextSpan(
            text: ' ${token.substring(1, token.length - 1)} ',
            style: style.copyWith(
              fontFamily: 'monospace',
              fontSize: (style.fontSize ?? 13.5) * 0.92,
              color: AppColors.warmAmber,
              backgroundColor: Colors.white.withValues(alpha: 0.10),
            ),
          ),
        );
      } else if (token.startsWith('[')) {
        final linkMatch = RegExp(r'^\[([^\]\n]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)$').firstMatch(token);
        if (linkMatch != null) {
          spans.add(
            TextSpan(
              text: linkMatch.group(1),
              style: style.copyWith(
                color: isUser ? Colors.white : AppColors.skyAccent,
                fontWeight: FontWeight.w600,
                decoration: TextDecoration.underline,
              ),
            ),
          );
        } else {
          spans.add(TextSpan(text: token, style: style));
        }
      } else if ((token.startsWith('*') && token.endsWith('*')) ||
          (token.startsWith('_') && token.endsWith('_'))) {
        final inner = token.substring(1, token.length - 1);
        spans.addAll(
          _parseInline(
            inner,
            style.copyWith(
              fontStyle: FontStyle.italic,
              color: isUser ? Colors.white : const Color(0xFFDBEAFE),
            ),
          ),
        );
      } else {
        spans.add(TextSpan(text: token, style: style));
      }
      cursor = match.end;
    }

    if (cursor < text.length) {
      spans.add(TextSpan(text: text.substring(cursor), style: style));
    }
    return spans;
  }

  Widget _buildInlineRichText(String text, TextStyle style) {
    final spans = _parseInline(text, style);
    if (spans.length == 1 && spans.first is TextSpan && (spans.first as TextSpan).children == null) {
      return Text((spans.first as TextSpan).text ?? '', style: (spans.first as TextSpan).style);
    }
    return Text.rich(TextSpan(children: spans, style: style));
  }

  @override
  Widget build(BuildContext context) {
    final lines = content.replaceAll('\r\n', '\n').split('\n');
    final widgets = <Widget>[];
    var i = 0;

    final bulletRegex = RegExp(r'^\s*[-*•]\s+(.+)$');
    final orderedRegex = RegExp(r'^\s*(\d+[.)])\s+(.+)$');
    final headingRegex = RegExp(r'^(#{1,4})\s+(.+)$');

    while (i < lines.length) {
      final raw = lines[i];
      final trimmed = raw.trim();

      if (trimmed.isEmpty) {
        i++;
        continue;
      }

      if (trimmed.startsWith('```')) {
        final codeBuf = <String>[];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeBuf.add(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        widgets.add(
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: const Color(0xFF09111F),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
            ),
            child: Text(
              codeBuf.join('\n'),
              style: baseStyle.copyWith(
                fontFamily: 'monospace',
                fontSize: (baseStyle.fontSize ?? 13.5) * 0.88,
                color: const Color(0xFFDBEAFE),
              ),
            ),
          ),
        );
        continue;
      }

      if (RegExp(r'^(-{3,}|\*{3,})$').hasMatch(trimmed)) {
        widgets.add(Divider(height: 10, color: Colors.white.withValues(alpha: 0.14)));
        i++;
        continue;
      }

      final heading = headingRegex.firstMatch(trimmed);
      if (heading != null) {
        final level = heading.group(1)!.length;
        final text = heading.group(2)!;
        widgets.add(
          _buildInlineRichText(
            text,
            baseStyle.copyWith(
              fontWeight: FontWeight.w700,
              fontSize: (baseStyle.fontSize ?? 13.5) + (level <= 2 ? 1.5 : 0.5),
              color: Colors.white,
            ),
          ),
        );
        i++;
        continue;
      }

      if (trimmed.startsWith('> ')) {
        final quotes = <String>[];
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          quotes.add(lines[i].trim().substring(2));
          i++;
        }
        widgets.add(
          Container(
            padding: const EdgeInsets.fromLTRB(10, 6, 8, 6),
            decoration: BoxDecoration(
              color: Colors.white.withValues(alpha: 0.05),
              border: Border(
                left: BorderSide(
                  color: AppColors.skyAccent.withValues(alpha: 0.65),
                  width: 2.5,
                ),
              ),
              borderRadius: const BorderRadius.horizontal(right: Radius.circular(8)),
            ),
            child: _buildInlineRichText(quotes.join('\n'), baseStyle),
          ),
        );
        continue;
      }

      final bulletMatch = bulletRegex.firstMatch(raw);
      if (bulletMatch != null) {
        final leadingSpaces = raw.length - raw.trimLeft().length;
        final text = bulletMatch.group(1)!;
        widgets.add(
          Padding(
            padding: EdgeInsets.only(left: leadingSpaces >= 2 ? 14 : 0),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Padding(
                  padding: const EdgeInsets.only(top: 7, right: 8),
                  child: Container(
                    width: 5,
                    height: 5,
                    decoration: BoxDecoration(
                      color: isUser ? Colors.white : AppColors.skyAccent,
                      shape: BoxShape.circle,
                    ),
                  ),
                ),
                Expanded(child: _buildInlineRichText(text, baseStyle)),
              ],
            ),
          ),
        );
        i++;
        continue;
      }

      final orderedMatch = orderedRegex.firstMatch(raw);
      if (orderedMatch != null) {
        widgets.add(
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.only(right: 7, top: 1),
                child: Text(
                  orderedMatch.group(1)!,
                  style: baseStyle.copyWith(
                    fontWeight: FontWeight.w700,
                    fontSize: (baseStyle.fontSize ?? 13.5) * 0.9,
                    color: isUser ? Colors.white : AppColors.warmAmber,
                  ),
                ),
              ),
              Expanded(child: _buildInlineRichText(orderedMatch.group(2)!, baseStyle)),
            ],
          ),
        );
        i++;
        continue;
      }

      final paraLines = <String>[];
      while (i < lines.length) {
        final cur = lines[i];
        final curTrim = cur.trim();
        if (curTrim.isEmpty ||
            curTrim.startsWith('```') ||
            RegExp(r'^(-{3,}|\*{3,})$').hasMatch(curTrim) ||
            headingRegex.hasMatch(curTrim) ||
            curTrim.startsWith('> ') ||
            bulletRegex.hasMatch(cur) ||
            orderedRegex.hasMatch(cur)) {
          break;
        }
        paraLines.add(curTrim);
        i++;
      }
      widgets.add(_buildInlineRichText(paraLines.join('\n'), baseStyle));
    }

    if (widgets.isEmpty) {
      return Text(content, style: baseStyle);
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        for (int k = 0; k < widgets.length; k++) ...[
          if (k > 0) const SizedBox(height: 6),
          widgets[k],
        ],
      ],
    );
  }
}

'use strict';
const Comment = require('../models/cmt.model');
const { convertToObjectIdMongodb } = require('../utils');

/**
 * key features: comment service
 * + add cmt [User, Shop]
 * + get a list of cmt [User, Shop]
 * + delete a cmt [User, Shop, Admin]
 */
class CommentService {
    static async createComment({
        productId, userId, content, parentCommentId = null
    }) {
        const comment = new Comment({
            comment_productId: productId,
            comment_userId: userId,
            comment_content: content,
            comment_parentCommentId: parentCommentId
        })
        let rightValue
        if (parentCommentId) {

        } else {
            const maxRightValue = await Comment.findOne({
                comment_productId: convertToObjectIdMongodb(productId),
            }, 'comment_right', { sort: { comment_right: -1 } })
            if(maxRightValue) {
                rightValue = maxRightValue.comment_right + 1
            }else {
                rightValue = 1
            }
        }
        //insert to cmt
        comment.comment_left = rightValue
        comment.comment_right = rightValue + 1
        await comment.save()
        return comment
    }
}

module.exports = CommentService;
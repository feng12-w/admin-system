'use strict';
exports.main = async (event, context) => {
  const { action, data } = event;
  
  switch (action) {
    case 'upload':
      return await uploadFile(data);
    case 'delete':
      return await deleteFile(data);
    case 'list':
      return await listFiles(data);
    default:
      return { code: 400, message: '未知操作' };
  }
};

// 上传文件
async function uploadFile(data) {
  const cloudPath = `uploads/${Date.now()}_${data.fileName}`;
  
  try {
    const result = await uniCloud.uploadFile({
      cloudPath: cloudPath,
      fileContent: data.fileContent
    });
    
    return {
      code: 200,
      data: {
        fileID: result.fileID,
        cloudPath: result.cloudPath
      }
    };
  } catch (error) {
    return { code: 500, message: error.message };
  }
}
